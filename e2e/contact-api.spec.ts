import { expect, test } from '@playwright/test';

test('the inquiry endpoint rejects untrusted origins before provider access [CONTACT-R12, R13, R16]', async ({ request }) => {
  const response = await request.post('/api/contact', {
    headers: { origin: 'https://untrusted.example' },
    data: {},
  });
  expect(response.status()).toBe(403);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(await response.json()).toMatchObject({ status: 'error', code: 'untrusted_origin' });
});

test('the inquiry endpoint does not accept GET or PUT [CONTACT-R10, R16]', async ({ request }) => {
  for (const method of ['GET', 'PUT']) {
    const response = await request.fetch('/api/contact', { method });
    expect(response.status()).toBe(405);
  }
});
