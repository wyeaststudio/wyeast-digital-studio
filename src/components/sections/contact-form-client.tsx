'use client';

import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { ContactForm } from './contact-form';
import { validateContactForm, type ContactField, type ContactFieldErrors, type ContactFormValues } from '@/lib/contact-validation';

const fields: ContactField[] = ['name', 'email', 'company', 'website', 'message'];
const submissionTimeoutMs = 15_000;
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

type SubmissionIdentity = {
  submissionId: string;
  submittedAt: number;
  values: ContactFormValues;
};

type FormStatus = {
  kind: 'pending' | 'success' | 'error';
  message: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readFieldErrors(value: unknown): ContactFieldErrors {
  if (!isRecord(value)) return {};

  const errors: ContactFieldErrors = {};
  for (const field of fields) {
    const message = value[field];
    if (typeof message === 'string' && message.length <= 200) errors[field] = message;
  }
  return errors;
}

function sameValues(left: ContactFormValues, right: ContactFormValues): boolean {
  return fields.every((field) => left[field] === right[field]);
}

function readValues(fieldIds: Record<ContactField, string>): ContactFormValues {
  const read = (field: ContactField) => {
    const element = document.getElementById(fieldIds[field]);
    return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.value.trim() : '';
  };
  return {
    name: read('name'),
    email: read('email'),
    company: read('company'),
    website: read('website'),
    message: read('message'),
  };
}

function getErrorMessage(code: unknown): string {
  if (code === 'rate_limited') return 'Too many inquiries have been sent recently. Please wait before trying again.';
  if (code === 'invalid_fields') return 'Please check the highlighted fields.';
  return 'We could not confirm that your inquiry was accepted. Your details are still here; you can safely retry.';
}

function isRequestFailure(error: unknown): boolean {
  return error instanceof TypeError || (
    error instanceof DOMException && ['AbortError', 'TimeoutError'].includes(error.name)
  );
}

export function ContactFormClient({ deliveryAvailable }: { deliveryAvailable: boolean }) {
  const instanceId = useId();
  const fieldIds: Record<ContactField, string> = {
    name: `${instanceId}-name`,
    email: `${instanceId}-email`,
    company: `${instanceId}-company`,
    website: `${instanceId}-website`,
    message: `${instanceId}-message`,
  };
  const formRef = useRef<HTMLFormElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const inFlightRef = useRef(false);
  const submissionIdentityRef = useRef<SubmissionIdentity | null>(null);
  const hydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydratedSnapshot);
  const [pending, setPending] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [expiredAttempt, setExpiredAttempt] = useState(false);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<FormStatus | null>(null);

  function readCurrentValues(): ContactFormValues {
    return readValues(fieldIds);
  }

  function checkDetails() {
    const nextErrors = validateContactForm(readCurrentValues());
    setErrors(nextErrors);
    setStatus(
      Object.keys(nextErrors).length === 0
        ? { kind: 'success', message: 'Your details pass the preview checks. Nothing has been sent or saved.' }
        : null,
    );

    const firstInvalid = fields.find((field) => nextErrors[field]);
    if (firstInvalid) document.getElementById(fieldIds[firstInvalid])?.focus();
  }

  function clearFieldError(field: ContactField) {
    submissionIdentityRef.current = null;
    setExpiredAttempt(false);
    setStatus(null);
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function prepareNewAttempt() {
    submissionIdentityRef.current = null;
    setExpiredAttempt(false);
    setStatus({
      kind: 'error',
      message: 'Your earlier attempt may have been accepted. Check whether it arrived before sending a new inquiry.',
    });
  }

  function startNewInquiry() {
    formRef.current?.reset();
    submissionIdentityRef.current = null;
    setErrors({});
    setExpiredAttempt(false);
    setAccepted(false);
    setStatus(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deliveryAvailable || accepted || inFlightRef.current) return;

    const values = readCurrentValues();
    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);
    setStatus(null);
    const firstInvalid = fields.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(fieldIds[firstInvalid])?.focus();
      return;
    }

    let identity = submissionIdentityRef.current;
    if (!identity || !sameValues(identity.values, values)) {
      if (typeof crypto.randomUUID !== 'function') {
        setStatus({ kind: 'error', message: 'This browser cannot create a secure submission identifier. Please email contact@wyeast.studio instead.' });
        return;
      }
      identity = { submissionId: crypto.randomUUID(), submittedAt: Date.now(), values };
      submissionIdentityRef.current = identity;
    }

    inFlightRef.current = true;
    setPending(true);
    setStatus({ kind: 'pending', message: 'Sending your inquiry…' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          honeypot: honeypotRef.current?.value ?? '',
          submissionId: identity.submissionId,
          submittedAt: identity.submittedAt,
        }),
        cache: 'no-store',
        credentials: 'same-origin',
        signal: AbortSignal.timeout(submissionTimeoutMs),
      });

      let body: unknown;
      try {
        body = await response.json();
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        setStatus({
          kind: 'error',
          message: 'We could not confirm that your inquiry was accepted. Your details are still here; you can safely retry.',
        });
        return;
      }

      if (response.status === 200 && response.ok && isRecord(body) && body.status === 'accepted') {
        submissionIdentityRef.current = null;
        setAccepted(true);
        setStatus({
          kind: 'success',
          message: 'Your inquiry was accepted by our email provider. This does not confirm inbox delivery.',
        });
        return;
      }

      const code = isRecord(body) ? body.code : undefined;
      const fieldErrors = isRecord(body) ? readFieldErrors(body.errors) : {};
      setErrors(fieldErrors);
      if (code === 'expired_submission') {
        submissionIdentityRef.current = null;
        setExpiredAttempt(true);
        setStatus({
          kind: 'error',
          message: 'This attempt has expired. Check whether your earlier inquiry arrived before starting a new one.',
        });
        return;
      }
      setStatus({ kind: 'error', message: getErrorMessage(code) });

      const firstServerError = fields.find((field) => fieldErrors[field]);
      if (firstServerError) document.getElementById(fieldIds[firstServerError])?.focus();
    } catch (error) {
      if (!isRequestFailure(error)) throw error;
      setStatus({
        kind: 'error',
        message: 'We could not confirm that your inquiry was accepted. Your details are still here; you can safely retry.',
      });
    } finally {
      inFlightRef.current = false;
      setPending(false);
    }
  }

  return (
    <ContactForm
      instanceId={instanceId}
      fieldIds={fieldIds}
      available={deliveryAvailable}
      hydrated={hydrated}
      pending={pending}
      accepted={accepted}
      expiredAttempt={expiredAttempt}
      errors={errors}
      status={status}
      formRef={formRef}
      honeypotRef={honeypotRef}
      onSubmit={submit}
      onCheck={checkDetails}
      onPrepareNewAttempt={prepareNewAttempt}
      onStartNewInquiry={startNewInquiry}
      onFieldChange={clearFieldError}
    />
  );
}
