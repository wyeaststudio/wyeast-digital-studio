import type { FormEventHandler, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import type { ContactField, ContactFieldErrors } from '@/lib/contact-validation';

type ContactFormProps = {
  instanceId: string;
  fieldIds: Record<ContactField, string>;
  available: boolean;
  hydrated: boolean;
  pending: boolean;
  accepted: boolean;
  expiredAttempt: boolean;
  errors: ContactFieldErrors;
  status: { kind: 'pending' | 'success' | 'error'; message: string } | null;
  formRef: RefObject<HTMLFormElement | null>;
  honeypotRef: RefObject<HTMLInputElement | null>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCheck: () => void;
  onPrepareNewAttempt: () => void;
  onStartNewInquiry: () => void;
  onFieldChange: (field: ContactField) => void;
};

const controlClass = 'min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function FieldDescription({ id, children }: { id: string; children: string }) {
  return <p id={id} className="mt-1 text-sm leading-5 text-muted-foreground">{children}</p>;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="mt-1 text-sm font-medium text-card-foreground">{message}</p> : null;
}

function FieldLabel({ htmlFor, children, required = false }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold">
      {children} <span className="font-normal text-muted-foreground">{required ? '(required)' : '(optional)'}</span>
    </label>
  );
}

export function ContactForm({
  instanceId, fieldIds, available, hydrated, pending, accepted, expiredAttempt,
  errors, status, formRef, honeypotRef, onSubmit, onCheck, onPrepareNewAttempt,
  onStartNewInquiry, onFieldChange,
}: ContactFormProps) {
  const describedBy = (field: ContactField) =>
    `${fieldIds[field]}-hint${errors[field] ? ` ${fieldIds[field]}-error` : ''}`;
  const locked = pending || accepted;

  return (
    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
      {!available && (
        <p role="status" className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm leading-6">
          Development preview — this form cannot send or store your inquiry.
        </p>
      )}

      <p id={`${instanceId}-title`} className="sr-only">Contact form</p>
      <form
        ref={formRef}
        aria-labelledby={`${instanceId}-title`}
        noValidate
        onSubmit={onSubmit}
        className="space-y-5"
      >
        {available && (
          <div aria-hidden="true" className="sr-only">
            <label htmlFor={`${instanceId}-honeypot`}>Leave this field empty</label>
            <input
              ref={honeypotRef}
              id={`${instanceId}-honeypot`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
        )}
        {Object.keys(errors).length > 0 && (
          <div className="rounded-lg border border-destructive p-4" role="alert" aria-atomic="true">
            <p className="font-semibold">Please check these fields:</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid gap-5">
          <div>
            <FieldLabel htmlFor={fieldIds.name} required>Name</FieldLabel>
            <FieldDescription id={`${fieldIds.name}-hint`}>Enter your name.</FieldDescription>
            <input
              id={fieldIds.name}
              type="text"
              autoComplete="name"
              required
              readOnly={locked}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={describedBy('name')}
              className={controlClass}
              onChange={() => onFieldChange('name')}
            />
            <FieldError id={`${fieldIds.name}-error`} message={errors.name} />
          </div>

          <div>
            <FieldLabel htmlFor={fieldIds.email} required>Email</FieldLabel>
            <FieldDescription id={`${fieldIds.email}-hint`}>Enter a valid email address.</FieldDescription>
            <input
              id={fieldIds.email}
              type="email"
              autoComplete="email"
              required
              readOnly={locked}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy('email')}
              className={controlClass}
              onChange={() => onFieldChange('email')}
            />
            <FieldError id={`${fieldIds.email}-error`} message={errors.email} />
          </div>

          <div>
            <FieldLabel htmlFor={fieldIds.company}>Company</FieldLabel>
            <FieldDescription id={`${fieldIds.company}-hint`}>Company or organization name.</FieldDescription>
            <input
              id={fieldIds.company}
              type="text"
              autoComplete="organization"
              readOnly={locked}
              aria-invalid={Boolean(errors.company)}
              aria-describedby={describedBy('company')}
              className={controlClass}
              onChange={() => onFieldChange('company')}
            />
            <FieldError id={`${fieldIds.company}-error`} message={errors.company} />
          </div>

          <div>
            <FieldLabel htmlFor={fieldIds.website}>Website</FieldLabel>
            <FieldDescription id={`${fieldIds.website}-hint`}>Include the full website address, such as https://example.com.</FieldDescription>
            <input
              id={fieldIds.website}
              type="url"
              autoComplete="url"
              readOnly={locked}
              aria-invalid={Boolean(errors.website)}
              aria-describedby={describedBy('website')}
              className={controlClass}
              onChange={() => onFieldChange('website')}
            />
            <FieldError id={`${fieldIds.website}-error`} message={errors.website} />
          </div>

          <div>
            <FieldLabel htmlFor={fieldIds.message} required>Message</FieldLabel>
            <FieldDescription id={`${fieldIds.message}-hint`}>Tell us a little about the project.</FieldDescription>
            <textarea
              id={fieldIds.message}
              rows={5}
              required
              readOnly={locked}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={describedBy('message')}
              className={`${controlClass} min-h-32 resize-y`}
              onChange={() => onFieldChange('message')}
            />
            <FieldError id={`${fieldIds.message}-error`} message={errors.message} />
          </div>
        </div>

        {!available ? (
          <Button type="button" size="lg" className="h-auto min-h-11 w-full whitespace-normal px-5 py-3" onClick={onCheck}>
            Check my details
          </Button>
        ) : expiredAttempt ? (
          <Button type="button" size="lg" className="h-auto min-h-11 w-full whitespace-normal px-5 py-3" onClick={onPrepareNewAttempt}>
            Prepare a new attempt
          </Button>
        ) : accepted ? (
          <Button type="button" size="lg" className="h-auto min-h-11 w-full whitespace-normal px-5 py-3" onClick={onStartNewInquiry}>
            Start a new inquiry
          </Button>
        ) : (
          <Button
            type={hydrated ? 'submit' : 'button'}
            size="lg"
            className="h-auto min-h-11 w-full whitespace-normal px-5 py-3"
            disabled={pending}
          >
            {pending ? 'Sending inquiry…' : 'Send inquiry'}
          </Button>
        )}

        {status && (
          <p
            role={status.kind === 'error' ? 'alert' : 'status'}
            aria-live={status.kind === 'error' ? 'assertive' : 'polite'}
            aria-atomic="true"
            className="text-sm leading-6"
          >
            {status.message}
          </p>
        )}
      </form>

      {available && (
        <p className="mt-5 text-sm leading-6 text-muted-foreground">
          We use your name, email, optional company and website, and message to respond to your inquiry.{' '}
          <a href="https://resend.com/legal/privacy-policy" className="underline underline-offset-4">Resend</a>{' '}
          processes the email sent to our studio.{' '}
          <a href="https://upstash.com/trust/privacy" className="underline underline-offset-4">Upstash</a>{' '}
          processes short-lived, pseudonymous rate-limit records to help prevent abuse; we do not store your inquiry in an application database. We keep inquiry messages in our mailbox for one month. Provider records are subject to their own retention policies. For privacy questions or deletion requests, email{' '}
          <a href="mailto:kelly.gibbens@wyeast.studio" className="underline underline-offset-4">kelly.gibbens@wyeast.studio</a>.
        </p>
      )}

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        JavaScript is required to use this form. Prefer email? Write to{' '}
        <a href="mailto:contact@wyeast.studio" className="underline underline-offset-4">contact@wyeast.studio</a>.
      </p>
    </div>
  );
}
