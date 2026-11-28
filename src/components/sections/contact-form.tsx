import { Button } from '@/components/ui/button';
import type { ContactField, ContactFieldErrors } from '@/lib/contact-validation';

type ContactFormProps = {
  instanceId: string;
  fieldIds: Record<ContactField, string>;
  errors: ContactFieldErrors;
  validationMessage: string | null;
  onCheck: () => void;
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
  instanceId, fieldIds, errors, validationMessage, onCheck, onFieldChange,
}: ContactFormProps) {
  const describedBy = (field: ContactField) =>
    `${fieldIds[field]}-hint${errors[field] ? ` ${fieldIds[field]}-error` : ''}`;

  return (
    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
      <p role="status" className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm leading-6">
        Development preview — this form cannot send or store your inquiry.
      </p>

      <h3 id={`${instanceId}-title`} className="sr-only">Contact form</h3>
      <form
        aria-labelledby={`${instanceId}-title`}
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="space-y-5"
      >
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
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor={fieldIds.name} required>Name</FieldLabel>
            <FieldDescription id={`${fieldIds.name}-hint`}>Enter your name.</FieldDescription>
            <input
              id={fieldIds.name}
              type="text"
              autoComplete="name"
              required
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
              aria-invalid={Boolean(errors.website)}
              aria-describedby={describedBy('website')}
              className={controlClass}
              onChange={() => onFieldChange('website')}
            />
            <FieldError id={`${fieldIds.website}-error`} message={errors.website} />
          </div>

          <div className="sm:col-span-2">
            <FieldLabel htmlFor={fieldIds.projectType}>Project type</FieldLabel>
            <FieldDescription id={`${fieldIds.projectType}-hint`}>What kind of website project do you have in mind?</FieldDescription>
            <input
              id={fieldIds.projectType}
              type="text"
              aria-invalid={Boolean(errors.projectType)}
              aria-describedby={describedBy('projectType')}
              className={controlClass}
              onChange={() => onFieldChange('projectType')}
            />
            <FieldError id={`${fieldIds.projectType}-error`} message={errors.projectType} />
          </div>

          <div className="sm:col-span-2">
            <FieldLabel htmlFor={fieldIds.message} required>Message</FieldLabel>
            <FieldDescription id={`${fieldIds.message}-hint`}>Tell us a little about the project.</FieldDescription>
            <textarea
              id={fieldIds.message}
              rows={5}
              required
              aria-invalid={Boolean(errors.message)}
              aria-describedby={describedBy('message')}
              className={`${controlClass} min-h-32 resize-y`}
              onChange={() => onFieldChange('message')}
            />
            <FieldError id={`${fieldIds.message}-error`} message={errors.message} />
          </div>
        </div>

        <Button type="button" size="lg" className="h-auto min-h-11 w-full whitespace-normal px-5 py-3" onClick={onCheck}>
          Check my details
        </Button>

        {validationMessage && <p role="status" className="text-sm leading-6">{validationMessage}</p>}
      </form>
    </div>
  );
}
