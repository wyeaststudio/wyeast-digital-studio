export type ContactFormValues = {
  name: string;
  email: string;
  company: string;
  website: string;
  message: string;
};

export type ContactField = keyof ContactFormValues;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

function hasHeaderControls(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || (code >= 127 && code <= 159);
  });
}

function isAbsoluteWebsiteUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function validateContactForm(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const company = values.company.trim();
  const website = values.website.trim();
  const message = values.message.trim();

  if (!name) errors.name = 'Enter your name.';
  else if (name.length < 2 || name.length > 80) errors.name = 'Name must be between 2 and 80 characters.';

  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > 254) errors.email = 'Email must be no more than 254 characters.';
  else if (hasHeaderControls(values.email) || !EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.';

  if (company && company.length > 120) errors.company = 'Company must be no more than 120 characters.';

  if (website.length > 2048) errors.website = 'Website must be no more than 2,048 characters.';
  else if (website && !isAbsoluteWebsiteUrl(website)) errors.website = 'Enter a full website URL, including https://.';

  if (!message) errors.message = 'Enter a message.';
  else if (message.length < 20 || message.length > 2000) {
    errors.message = 'Message must be between 20 and 2,000 characters.';
  }

  return errors;
}
