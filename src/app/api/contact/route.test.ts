// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { POST } = await import('./route');

const origin = 'https://wyeast.studio';
const redisUrl = 'https://contact-test.upstash.io';
const emailUrl = 'https://api.resend.com/emails';
const now = new Date('2026-12-28T19:00:00Z').getTime();
const payload = {
  name: 'Taylor',
  email: 'taylor@example.com',
  company: '',
  website: '',
  message: 'I would like to discuss a website project.',
  honeypot: '',
  submissionId: '4bf34d50-eced-42cd-9a9e-6cc117a97755',
  submittedAt: now,
};

function request(body: unknown = payload, headers: HeadersInit = {}): Request {
  return new Request(`${origin}/api/contact`, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.1', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function rateResult(count = 1, globalCount = 1) {
  const seconds = Math.floor(now / 1000);
  return { result: [count, seconds + 900, globalCount, seconds + 3600, seconds] };
}

describe('POST /api/contact [CONTACT-R9–R14, R16]', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const log = vi.fn<typeof console.error>();

  beforeEach(() => {
    vi.spyOn(Date, 'now').mockReturnValue(now);
    vi.stubEnv('CONTACT_FORM_ENABLED', 'true');
    vi.stubEnv('CONTACT_FORM_SECRET', 'a'.repeat(64));
    vi.stubEnv('RESEND_API_KEY', 're_test_only');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', redisUrl);
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test_only_redis_token');
    vi.stubEnv('CONTACT_ALLOWED_ORIGINS', origin);
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (url) => {
      if (url === redisUrl) return Response.json(rateResult());
      if (url === emailUrl) return Response.json({ id: 'test-email-id' });
      throw new Error('Unexpected provider URL');
    });
    vi.spyOn(console, 'error').mockImplementation(log);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
    log.mockClear();
  });

  it('uses a fixed plain-text envelope, validated Reply-To, and no-store provider calls [CONTACT-R9, R13]', async () => {
    const response = await POST(request({ ...payload, name: ' Taylor ', message: ` ${payload.message}\n<script>untrusted text</script> ` }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'accepted' });
    expect(response.headers.get('cache-control')).toBe('no-store');
    const [url, options] = fetchMock.mock.calls[1]!;
    expect(url).toBe(emailUrl);
    expect(options).toMatchObject({ method: 'POST', cache: 'no-store', redirect: 'error', credentials: 'omit' });
    expect(options?.signal).toBeInstanceOf(AbortSignal);
    const sent: unknown = JSON.parse(String(options?.body));
    expect(sent).toEqual({
      from: 'contact@wyeast.studio', to: ['contact@wyeast.studio'], subject: 'Website inquiry',
      reply_to: payload.email,
      text: `Name: Taylor\nEmail: ${payload.email}\nCompany: (not provided)\nWebsite: (not provided)\n\nMessage:\n${payload.message}\n<script>untrusted text</script>`,
    });
    expect(log).not.toHaveBeenCalled();
  });

  it.each(['', 'false'])('does not contact providers when delivery is disabled (%j) [CONTACT-R13]', async (enabled) => {
    vi.stubEnv('CONTACT_FORM_ENABLED', enabled);
    expect((await POST(request())).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['CONTACT_FORM_ENABLED', 'yes'],
    ['CONTACT_FORM_SECRET', ''],
    ['CONTACT_FORM_SECRET', 'not-a-random-hex-secret'],
    ['RESEND_API_KEY', ''],
    ['UPSTASH_REDIS_REST_TOKEN', ''],
    ['UPSTASH_REDIS_REST_URL', 'https://contact-test.upstash.io.attacker.example'],
    ['UPSTASH_REDIS_REST_URL', 'https://secret@contact-test.upstash.io'],
    ['UPSTASH_REDIS_REST_URL', 'https://contact-test.upstash.io/?token=secret'],
    ['UPSTASH_REDIS_REST_URL', 'http://contact-test.upstash.io'],
    ['CONTACT_ALLOWED_ORIGINS', '*'],
    ['CONTACT_ALLOWED_ORIGINS', `${origin}/`],
    ['CONTACT_ALLOWED_ORIGINS', 'http://wyeast.studio'],
  ])('fails closed for invalid %s configuration [CONTACT-R13]', async (name, value) => {
    vi.stubEnv(name, value);
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith('Contact request unavailable:', 'configuration');
    expect(await response.text()).not.toContain(value || 're_test_only');
  });

  it.each(['', 'null', 'https://attacker.example', 'https://wyeast.studio.attacker.example', `${origin}/`, 'https://user@wyeast.studio'])(
    'rejects untrusted Origin %j without provider traffic [CONTACT-R12]', async (value) => {
      const response = await POST(request(payload, { origin: value, host: 'wyeast.studio', 'x-forwarded-host': 'wyeast.studio' }));
      expect(response.status).toBe(403);
      expect(response.headers.has('access-control-allow-origin')).toBe(false);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('rejects missing Origin even with a trusted Host [CONTACT-R12]', async () => {
    const input = request();
    input.headers.delete('origin');
    expect((await POST(input)).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['', 'unknown', '192.0.2.1, 198.51.100.1'])('rejects invalid trusted client address %j without falling back [CONTACT-R11]', async (address) => {
    expect((await POST(request(payload, { 'x-vercel-forwarded-for': address, 'x-forwarded-for': '192.0.2.9', 'x-real-ip': '192.0.2.10' }))).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the trusted address rather than spoofable alternatives and stores no raw address [CONTACT-R11, R13]', async () => {
    await POST(request(payload, { 'x-forwarded-for': '198.51.100.1' }));
    await POST(request(payload, { 'x-forwarded-for': '198.51.100.2' }));
    const first = String(fetchMock.mock.calls[0]![1]?.body);
    const second = String(fetchMock.mock.calls[2]![1]?.body);
    expect(first).toBe(second);
    expect(first).not.toContain('192.0.2.1');
    expect(first).not.toContain('198.51.100.');
    expect(first).not.toContain(payload.email);
    expect(first).toContain('{contact:production}:client:');
  });

  it('normalizes equivalent IPv6 addresses into the same quota [CONTACT-R11]', async () => {
    await POST(request(payload, { 'x-vercel-forwarded-for': '2001:0DB8:0000:0000:0000:0000:0000:0001' }));
    await POST(request(payload, { 'x-vercel-forwarded-for': '2001:db8::1' }));
    expect(fetchMock.mock.calls[0]![1]?.body).toBe(fetchMock.mock.calls[2]![1]?.body);
  });

  it('disallows unsupported hosting but permits an explicitly trusted development loopback [CONTACT-R11]', async () => {
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('NODE_ENV', 'production');
    expect((await POST(request())).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('CONTACT_ALLOWED_ORIGINS', 'http://localhost:3000');
    expect((await POST(request(payload, { origin: 'http://localhost:3000' }))).status).toBe(200);
    const first = fetchMock.mock.calls[0]![1]?.body;
    await POST(request(payload, { origin: 'http://localhost:3000', 'x-vercel-forwarded-for': '198.51.100.3' }));
    expect(fetchMock.mock.calls[2]![1]?.body).toBe(first);
  });

  it.each([
    [5, 50, 200, null],
    [6, 1, 429, '900'],
    [1, 51, 429, '3600'],
    [6, 51, 429, '3600'],
  ])('enforces exact quotas (%i client, %i global) [CONTACT-R11]', async (count, globalCount, status, retry) => {
    fetchMock.mockResolvedValueOnce(Response.json(rateResult(count, globalCount)));
    const response = await POST(request());
    expect(response.status).toBe(status);
    expect(response.headers.get('retry-after')).toBe(retry);
    expect(fetchMock).toHaveBeenCalledTimes(status === 200 ? 2 : 1);
  });

  it.each([
    { error: 'sensitive provider error' }, { result: null }, { result: [1, 2] },
    { result: ['1', 1, 1, 1, 1] }, { result: [-1, 1, 1, 1, 1] },
    { result: [1, 1, 1, 1, 1] }, { result: [1, Infinity, 1, 1, 1] },
    { ...rateResult(), error: 'provider error' },
  ])('rejects malformed or failed Redis result %# without sending [CONTACT-R11]', async (result) => {
    fetchMock.mockResolvedValueOnce(Response.json(result));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await response.text()).not.toContain('sensitive');
  });

  it.each([
    { ...payload, to: 'attacker@example.com' },
    { ...payload, email: 'taylor@example.com\r\nBcc: attacker@example.com' },
    { ...payload, name: 7 }, { ...payload, message: [] }, { ...payload, email: null },
    { ...payload, website: 'javascript:alert(1)' }, { ...payload, honeypot: 'spam' },
    { ...payload, submissionId: 'not-a-uuid' }, { ...payload, submittedAt: '2026-12-28' },
    { ...payload, submittedAt: now - 23 * 60 * 60 * 1000 - 1 },
    { ...payload, submittedAt: now + 5 * 60 * 1000 + 1 },
    [], null, 3,
  ])('rejects invalid payload %# after consuming the attempt budget [CONTACT-R10, R11, R14]', async (body) => {
    const response = await POST(request(body));
    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await response.text()).not.toContain('attacker@example.com');
  });

  it('returns typed field errors and requires every documented field [CONTACT-R10]', async () => {
    const response = await POST(request({ ...payload, name: '', message: '' }));
    expect(await response.json()).toMatchObject({ errors: { name: 'Enter your name.', message: 'Enter a message.' } });
    const incomplete: Record<string, unknown> = { ...payload };
    delete incomplete.company;
    expect((await POST(request(incomplete))).status).toBe(400);
  });

  it.each(['{', '{"name":', 'null'])('rejects malformed or invalid JSON %j [CONTACT-R10]', async (body) => {
    expect((await POST(request(body))).status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['text/plain', ''],
    ['application/json; unexpected=true', ''],
    ['application/json', 'gzip'],
    ['application/json', 'br'],
  ])('rejects unsupported content type/encoding %j, %j [CONTACT-R10]', async (contentType, encoding) => {
    expect((await POST(request(payload, { 'content-type': contentType, 'content-encoding': encoding }))).status).toBe(415);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('accepts standard JSON charset and valid timestamp boundaries [CONTACT-R10, R14]', async () => {
    for (const submittedAt of [now - 23 * 60 * 60 * 1000, now + 5 * 60 * 1000]) {
      expect((await POST(request({ ...payload, submittedAt }, { 'content-type': 'application/json; charset=utf-8' }))).status).toBe(200);
    }
  });

  it('enforces the actual streamed byte count, not Content-Length [CONTACT-R10]', async () => {
    const json = JSON.stringify(payload);
    const exact = `${json}${' '.repeat(16 * 1024 - Buffer.byteLength(json))}`;
    expect((await POST(request(exact, { 'content-length': '1' }))).status).toBe(200);
    expect((await POST(request(`${exact} `, { 'content-length': '1' }))).status).toBe(413);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('rejects multibyte overflow and invalid UTF-8 before email [CONTACT-R10]', async () => {
    expect((await POST(request({ ...payload, message: '😀'.repeat(5000) }))).status).toBe(413);
    const input = new Request(`${origin}/api/contact`, {
      method: 'POST', headers: request().headers, body: new Uint8Array([0xff]),
    });
    expect((await POST(input)).status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('counts multiple chunks and cancels an overflowing stream [CONTACT-R10]', async () => {
    const cancel = vi.fn();
    const options = {
      method: 'POST', headers: request().headers, duplex: 'half',
      body: new ReadableStream<Uint8Array>({
        pull(controller) { controller.enqueue(new Uint8Array(8192)); },
        cancel,
      }),
    };
    expect((await POST(new Request(`${origin}/api/contact`, options))).status).toBe(413);
    await vi.waitFor(() => expect(cancel).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('bounds time spent reading a stalled request body [CONTACT-R10]', async () => {
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => timeout(ms === 3000 ? 5 : ms));
    const cancel = vi.fn();
    const options = {
      method: 'POST', headers: request().headers, duplex: 'half',
      body: new ReadableStream<Uint8Array>({ cancel }),
    };
    expect((await POST(new Request(`${origin}/api/contact`, options))).status).toBe(400);
    await vi.waitFor(() => expect(cancel).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('times out a stalled provider response instead of reporting success [CONTACT-R14]', async () => {
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => timeout(ms === 10000 ? 5 : ms));
    fetchMock.mockResolvedValueOnce(Response.json(rateResult()))
      .mockResolvedValueOnce(new Response(new ReadableStream<Uint8Array>()));
    expect((await POST(request())).status).toBe(503);
  });

  it('reuses provider retry identity for unchanged normalized values and changes it for a new payload [CONTACT-R14]', async () => {
    await POST(request());
    await POST(request({ ...payload, name: ' Taylor ' }));
    await POST(request({ ...payload, message: `${payload.message} A follow-up.` }));
    const key = (index: number) => new Headers(fetchMock.mock.calls[index]![1]?.headers).get('idempotency-key');
    expect(key(1)).toMatch(/^contact\/[a-f0-9]{64}$/);
    expect(key(3)).toBe(key(1));
    expect(key(5)).not.toBe(key(1));
    expect(key(1)).not.toContain(payload.email);
  });

  it.each([redisUrl, emailUrl])('handles transport failures and timeouts at %s without unsafe logs [CONTACT-R11, R13, R14]', async (failedUrl) => {
    for (const error of [new TypeError(`failure containing ${payload.email}`), new DOMException('secret detail', 'TimeoutError')]) {
      fetchMock.mockImplementation(async (url) => {
        if (url === failedUrl) throw error;
        return Response.json(rateResult());
      });
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.text()).not.toContain(payload.email);
      expect(JSON.stringify(log.mock.calls)).not.toContain(payload.email);
      expect(JSON.stringify(log.mock.calls)).not.toContain('secret detail');
    }
  });

  it.each([
    { status: 401, body: '{"error":"private detail"}' },
    { status: 200, body: '{"error":"private detail"}' },
    { status: 200, body: '{"id":""}' },
    { status: 200, body: '{"id":"valid","error":"private detail"}' },
    { status: 200, body: 'not JSON' },
    { status: 200, body: 'x'.repeat(16385) },
  ])('never reports acceptance for an invalid email response %# [CONTACT-R9, R13, R14]', async ({ status, body }) => {
    fetchMock.mockResolvedValueOnce(Response.json(rateResult())).mockResolvedValueOnce(new Response(body, { status }));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain('private detail');
  });
});
