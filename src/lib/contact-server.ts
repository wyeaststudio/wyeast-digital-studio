import 'server-only';

import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { validateContactForm, type ContactFieldErrors, type ContactFormValues } from './contact-validation';

const mailbox = 'contact@wyeast.studio';
const subject = 'Website inquiry';
const retryWindowMs = 23 * 60 * 60 * 1000;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const payloadKeys = new Set(['name', 'email', 'company', 'website', 'message', 'honeypot', 'submissionId', 'submittedAt']);

// Redis time and one script keep both fixed-window quotas consistent across instances.
export const CONTACT_RATE_LIMIT_SCRIPT = `
local now = tonumber(redis.call('TIME')[1])
local periods = {900, 3600}
local counts = {}
local resets = {}
for i = 1, 2 do
  local window = math.floor(now / periods[i]) * periods[i]
  local previous = tonumber(redis.call('HGET', KEYS[i], 'window'))
  if previous ~= window then
    redis.call('HSET', KEYS[i], 'window', window, 'count', 0)
  end
  counts[i] = redis.call('HINCRBY', KEYS[i], 'count', 1)
  resets[i] = window + periods[i]
  redis.call('EXPIREAT', KEYS[i], resets[i])
end
return {counts[1], resets[1], counts[2], resets[2], now}
`;

type ContactConfig = {
  origins: Set<string>;
  secret: string;
  resendKey: string;
  redisUrl: string;
  redisToken: string;
  namespace: string;
  vercel: boolean;
};

class ContactFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly options: { errors?: ContactFieldErrors; retryAfter?: number; operational?: boolean } = {},
  ) {
    super(message);
  }
}

function unavailable(code: string): ContactFailure {
  return new ContactFailure(503, code, 'Sending is temporarily unavailable. Please try again later.', { operational: true });
}

function invalidRequest(): ContactFailure {
  return new ContactFailure(400, 'invalid_request', 'Please check your inquiry and try again.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTransportError(error: unknown): boolean {
  return error instanceof TypeError || (error instanceof DOMException && ['AbortError', 'TimeoutError'].includes(error.name));
}

function parseOrigin(value: string): URL | null {
  try {
    const url = new URL(value);
    return value === url.origin && !url.username && !url.password ? url : null;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

function isLoopback(url: URL): boolean {
  return ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}

function getConfig(): ContactConfig {
  if (!process.env.CONTACT_FORM_ENABLED || process.env.CONTACT_FORM_ENABLED === 'false') {
    throw new ContactFailure(503, 'disabled', 'Online sending is not available yet.');
  }
  const { CONTACT_FORM_SECRET: secret, RESEND_API_KEY: resendKey, UPSTASH_REDIS_REST_URL: redisUrl,
    UPSTASH_REDIS_REST_TOKEN: redisToken, CONTACT_ALLOWED_ORIGINS: allowedOrigins } = process.env;
  if (
    process.env.CONTACT_FORM_ENABLED !== 'true' ||
    !secret || !/^[a-f0-9]{64}$/i.test(secret) ||
    !resendKey || !/^re_[a-z0-9_-]+$/i.test(resendKey) ||
    !redisToken || !/^[a-z0-9._~+\/-]+=*$/i.test(redisToken) ||
    !redisUrl || !allowedOrigins
  ) throw unavailable('configuration');

  const endpoint = parseOrigin(redisUrl);
  if (!endpoint || endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.upstash.io') || endpoint.port) {
    throw unavailable('configuration');
  }
  const origins = new Set(allowedOrigins.split(',').map((origin) => origin.trim()));
  for (const origin of origins) {
    const parsed = parseOrigin(origin);
    if (!parsed || (parsed.protocol !== 'https:' && !(process.env.NODE_ENV === 'development' && parsed.protocol === 'http:' && isLoopback(parsed)))) {
      throw unavailable('configuration');
    }
  }
  const vercel = process.env.VERCEL === '1';
  const environment = vercel ? process.env.VERCEL_ENV : process.env.NODE_ENV;
  if (!environment || !['production', 'preview', 'development', 'test'].includes(environment)) throw unavailable('configuration');
  return { origins, secret, resendKey, redisUrl, redisToken, namespace: `{contact:${environment}}`, vercel };
}

export function isContactDeliveryConfigured(): boolean {
  try {
    getConfig();
    return true;
  } catch (error) {
    if (error instanceof ContactFailure) return false;
    throw error;
  }
}

function clientIdentity(request: Request, config: ContactConfig, origin: string): string {
  if (config.vercel) {
    const address = request.headers.get('x-vercel-forwarded-for')?.trim() ?? '';
    const version = isIP(address);
    if (version === 4) return address;
    if (version === 6) return new URL(`http://[${address}]/`).hostname.slice(1, -1);
    throw unavailable('client_address');
  }
  if (process.env.NODE_ENV === 'development' && isLoopback(new URL(origin))) return 'local';
  throw unavailable('client_address');
}

function digest(config: ContactConfig, purpose: string, value: string): string {
  return createHmac('sha256', config.secret).update(`${purpose}\0${value}`).digest('hex');
}

async function readJson(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
  timeoutMs: number,
  failure: ContactFailure,
  oversized = failure,
): Promise<unknown> {
  if (!body) throw failure;
  let bytes = 0;
  const limited = body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > maxBytes) throw oversized;
      controller.enqueue(chunk);
    },
  }), { signal: AbortSignal.timeout(timeoutMs) });
  try {
    const buffer = await new Response(limited).arrayBuffer();
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer));
  } catch (error) {
    if (error instanceof SyntaxError || isTransportError(error)) throw failure;
    throw error;
  }
}

async function providerRequest(
  url: string,
  body: unknown,
  headers: Record<string, string>,
  timeoutMs: number,
  failure: ContactFailure,
): Promise<unknown> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw failure;
    }
    return await readJson(response.body, 16 * 1024, timeoutMs, failure);
  } catch (error) {
    if (isTransportError(error)) throw failure;
    throw error;
  }
}

async function checkRateLimit(config: ContactConfig, identity: string): Promise<void> {
  const clientKey = `${config.namespace}:client:${digest(config, 'rate-limit', identity)}`;
  const result = await providerRequest(
    config.redisUrl,
    ['EVAL', CONTACT_RATE_LIMIT_SCRIPT, 2, clientKey, `${config.namespace}:global`],
    { Authorization: `Bearer ${config.redisToken}` },
    5000,
    unavailable('rate_limit_service'),
  );
  if (!isRecord(result) || 'error' in result || !Array.isArray(result.result) || result.result.length !== 5) throw unavailable('rate_limit_service');
  const counters: unknown[] = result.result;
  if (!counters.every((value) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0)) throw unavailable('rate_limit_service');
  const [count, reset, globalCount, globalReset, now] = counters;
  if (typeof count !== 'number' || typeof reset !== 'number' || typeof globalCount !== 'number' || typeof globalReset !== 'number' || typeof now !== 'number' ||
    reset <= now || reset > now + 900 || globalReset <= now || globalReset > now + 3600) throw unavailable('rate_limit_service');
  const retryAfter = Math.max(count > 5 ? reset - now : 0, globalCount > 50 ? globalReset - now : 0);
  if (retryAfter > 0) {
    throw new ContactFailure(429, 'rate_limited', 'Too many attempts. Please wait before trying again.', { retryAfter });
  }
}

function parseSubmission(body: unknown): { values: ContactFormValues; submissionId: string; submittedAt: number } {
  if (!isRecord(body) || Object.keys(body).length !== payloadKeys.size || Object.keys(body).some((key) => !payloadKeys.has(key)) ||
    typeof body.name !== 'string' || typeof body.email !== 'string' || typeof body.company !== 'string' ||
    typeof body.website !== 'string' || typeof body.message !== 'string' || typeof body.honeypot !== 'string' ||
    typeof body.submissionId !== 'string' || !uuidPattern.test(body.submissionId) ||
    typeof body.submittedAt !== 'number' || !Number.isSafeInteger(body.submittedAt)) throw invalidRequest();
  if (body.honeypot) throw invalidRequest();
  const now = Date.now();
  if (body.submittedAt < now - retryWindowMs || body.submittedAt > now + 5 * 60 * 1000) {
    throw new ContactFailure(400, 'expired_submission', 'This attempt has expired. Check whether your earlier inquiry arrived before starting a new one.');
  }
  const rawValues: ContactFormValues = {
    name: body.name, email: body.email, company: body.company, website: body.website, message: body.message,
  };
  const errors = validateContactForm(rawValues);
  if (Object.keys(errors).length) throw new ContactFailure(400, 'invalid_fields', 'Please check the highlighted fields.', { errors });
  return {
    values: {
      name: body.name.trim(), email: body.email.trim(), company: body.company.trim(),
      website: body.website.trim(), message: body.message.trim(),
    },
    submissionId: body.submissionId.toLowerCase(),
    submittedAt: body.submittedAt,
  };
}

async function sendInquiry(config: ContactConfig, submission: ReturnType<typeof parseSubmission>): Promise<void> {
  const { values, submissionId, submittedAt } = submission;
  const payload = {
    from: mailbox,
    to: [mailbox],
    subject,
    reply_to: values.email,
    text: [
      `Name: ${values.name}`, `Email: ${values.email}`, `Company: ${values.company || '(not provided)'}`,
      `Website: ${values.website || '(not provided)'}`, '', 'Message:', values.message,
    ].join('\n'),
  };
  const idempotencyKey = `contact/${digest(config, 'email', JSON.stringify([submissionId, submittedAt, payload]))}`;
  const result = await providerRequest('https://api.resend.com/emails', payload, {
    Authorization: `Bearer ${config.resendKey}`,
    'Idempotency-Key': idempotencyKey,
  }, 10000, unavailable('email_service'));
  if (!isRecord(result) || typeof result.id !== 'string' || !/^[a-z0-9_-]{1,200}$/i.test(result.id) || 'error' in result) throw unavailable('email_service');
}

export async function handleContactRequest(request: Request): Promise<Response> {
  try {
    const config = getConfig();
    const origin = request.headers.get('origin') ?? '';
    if (!parseOrigin(origin) || !config.origins.has(origin)) throw new ContactFailure(403, 'untrusted_origin', 'This request is not allowed.');
    await checkRateLimit(config, clientIdentity(request, config, origin));
    if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?\s*$/i.test(request.headers.get('content-type') ?? '') ||
      !['', 'identity'].includes(request.headers.get('content-encoding') ?? '')) {
      throw new ContactFailure(415, 'unsupported_content', 'Send the inquiry as JSON.');
    }
    const body = await readJson(request.body, 16 * 1024, 3000, invalidRequest(),
      new ContactFailure(413, 'request_too_large', 'Your inquiry is too large. Please shorten it and try again.'));
    await sendInquiry(config, parseSubmission(body));
    return Response.json({ status: 'accepted' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (!(error instanceof ContactFailure)) throw error;
    if (error.options.operational) console.error('Contact request unavailable:', error.code);
    return Response.json({
      status: 'error', code: error.code, message: error.message,
      ...(error.options.errors ? { errors: error.options.errors } : {}),
    }, {
      status: error.status,
      headers: {
        'Cache-Control': 'no-store',
        ...(error.options.retryAfter ? { 'Retry-After': String(error.options.retryAfter) } : {}),
      },
    });
  }
}
