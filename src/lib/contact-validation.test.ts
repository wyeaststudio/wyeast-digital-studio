import { describe, expect, it } from 'vitest';
import { validateContactForm, type ContactFormValues } from './contact-validation';

const validValues: ContactFormValues = {
  name: 'Taylor',
  email: 'taylor@example.com',
  company: '',
  website: '',
  message: 'I would like to discuss a website project.',
};

describe('validateContactForm [CONTACT-R3, R4]', () => {
  it('accepts required values and leaves optional fields blank', () => {
    expect(validateContactForm(validValues)).toEqual({});
  });

  it('returns field-specific errors for invalid required and optional values', () => {
    expect(validateContactForm({
      ...validValues,
      name: 'T',
      email: 'not-an-email',
      company: 'a'.repeat(121),
      website: 'example.com',
      message: 'Too short.',
    })).toEqual({
      name: 'Name must be between 2 and 80 characters.',
      email: 'Enter a valid email address.',
      company: 'Company must be no more than 120 characters.',
      website: 'Enter a full website URL, including https://.',
      message: 'Message must be between 20 and 2,000 characters.',
    });
  });

  it('requires the required values and enforces the approved boundaries', () => {
    expect(validateContactForm({
      ...validValues,
      name: '',
      email: '',
      message: '',
    })).toEqual({
      name: 'Enter your name.',
      email: 'Enter your email address.',
      message: 'Enter a message.',
    });
    expect(validateContactForm({
      ...validValues,
      name: 'N'.repeat(80),
      company: 'C'.repeat(120),
      website: 'https://example.com/project',
      message: 'M'.repeat(2000),
    })).toEqual({});
  });

  it('enforces email and website limits at their exact boundaries [CONTACT-R10]', () => {
    const email = `${'a'.repeat(242)}@example.com`;
    const prefix = 'https://example.com/';
    const website = `${prefix}${'a'.repeat(2048 - prefix.length)}`;
    expect(validateContactForm({ ...validValues, email, website })).toEqual({});
    expect(validateContactForm({ ...validValues, email: `a${email}`, website: `${website}a` })).toEqual({
      email: 'Email must be no more than 254 characters.',
      website: 'Website must be no more than 2,048 characters.',
    });
  });

  it.each(['\r', '\n', '\0', '\u007f', '\u0085'])('rejects email header control %j even if trimming would remove it [CONTACT-R10]', (control) => {
    expect(validateContactForm({ ...validValues, email: `${control}taylor@example.com` })).toEqual({
      email: 'Enter a valid email address.',
    });
  });

  it.each(['Taylor <taylor@example.com>', 'taylor@example.com,other@example.com', 'taylor@example.com;other', 'taylor@<example.com>'])(
    'rejects display names, mailbox lists and header syntax in %j [CONTACT-R10]', (email) => {
      expect(validateContactForm({ ...validValues, email })).toEqual({ email: 'Enter a valid email address.' });
    },
  );
});
