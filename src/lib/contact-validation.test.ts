import { describe, expect, it } from 'vitest';
import { validateContactForm, type ContactFormValues } from './contact-validation';

const validValues: ContactFormValues = {
  name: 'Taylor',
  email: 'taylor@example.com',
  company: '',
  website: '',
  projectType: '',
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
});
