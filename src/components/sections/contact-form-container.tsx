'use client';

import { useId, useState } from 'react';
import { ContactForm } from './contact-form';
import { validateContactForm, type ContactField, type ContactFormValues } from '@/lib/contact-validation';

const fields: ContactField[] = ['name', 'email', 'company', 'website', 'projectType', 'message'];

export function ContactFormContainer() {
  const instanceId = useId();
  const fieldIds: Record<ContactField, string> = {
    name: `${instanceId}-name`,
    email: `${instanceId}-email`,
    company: `${instanceId}-company`,
    website: `${instanceId}-website`,
    projectType: `${instanceId}-projectType`,
    message: `${instanceId}-message`,
  };
  const [errors, setErrors] = useState<ReturnType<typeof validateContactForm>>({});
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  function readValue(field: ContactField): string {
    const element = document.getElementById(fieldIds[field]);
    return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.value : '';
  }

  function checkDetails() {
    const values: ContactFormValues = {
      name: readValue('name'),
      email: readValue('email'),
      company: readValue('company'),
      website: readValue('website'),
      projectType: readValue('projectType'),
      message: readValue('message'),
    };
    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);
    setValidationMessage(
      Object.keys(nextErrors).length === 0
        ? 'Your details pass the preview checks. Nothing has been sent or saved.'
        : null,
    );

    const firstInvalid = fields.find((field) => nextErrors[field]);
    if (firstInvalid) document.getElementById(fieldIds[firstInvalid])?.focus();
  }

  function clearFieldError(field: ContactField) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setValidationMessage(null);
  }

  return (
    <ContactForm
      instanceId={instanceId}
      fieldIds={fieldIds}
      errors={errors}
      validationMessage={validationMessage}
      onCheck={checkDetails}
      onFieldChange={clearFieldError}
    />
  );
}
