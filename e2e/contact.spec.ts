import { expect, test, type Locator } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

const paths = [
  '/', '/contact', '/services',
  '/services/accessibility', '/services/high-performance', '/services/answer-engine-optimization',
  '/services/generative-engine-optimization', '/services/search-engine-optimization', '/services/local-business-websites',
] as const;
const labels = ['Name (required)', 'Email (required)', 'Company (optional)', 'Website (optional)', 'Message (required)'];
const acceptedMessage = 'Your inquiry was accepted by our email provider. This does not confirm inbox delivery.';

async function fillValidForm(form: Locator) {
  await form.getByLabel('Name (required)').fill('Taylor');
  await form.getByLabel('Email (required)').fill('taylor@example.com');
  await form.getByLabel('Message (required)').fill('I would like to discuss a website project.');
}

test('Contact renders one section with its heading as the page h1 [CONTACT-R1, R6]', async ({ page }) => {
  await page.goto('/contact');
  const main = page.getByRole('main');
  const sections = main.locator(':scope > section');
  await expect(sections).toHaveCount(1);
  await expect(main.locator(':scope > header')).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(sections.first().getByRole('heading', { level: 1 })).toBeVisible();
  await expect(sections.first().getByRole('form', { name: 'Contact form' })).toBeVisible();
  await expect(sections.first()).toHaveAttribute('data-sanity', /path=sections:contact-form;/);
});

test('the Contact heading scrolls with the page at desktop width [CONTACT-R1, R7]', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto('/contact');
  const heading = page.getByRole('main').getByRole('heading', { level: 1 });
  const before = await heading.evaluate((element) => element.getBoundingClientRect().top);
  await page.evaluate(() => window.scrollBy(0, 300));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const after = await heading.evaluate((element) => element.getBoundingClientRect().top);
  expect(before - after).toBeCloseTo(await page.evaluate(() => window.scrollY), 0);
});

for (const path of paths) {
  test(`shared contact fields are stacked at mobile and desktop widths on ${path} [CONTACT-R2, R4, R7]`, async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const form = page.getByRole('form', { name: 'Contact form' });
      await expect(form).toHaveCount(1);
      await expect(form.getByRole('textbox')).toHaveCount(labels.length);
      await expect(form.getByLabel(/project type/i)).toHaveCount(0);

      const boxes = await Promise.all(labels.map(async (label) => {
        const field = form.getByLabel(label, { exact: true });
        await expect(field).toBeVisible();
        return field.boundingBox();
      }));
      for (let index = 1; index < boxes.length; index++) {
        expect(boxes[index]!.y).toBeGreaterThanOrEqual(boxes[index - 1]!.y + boxes[index - 1]!.height);
      }
    }
  });
}

test('the browser posts only the documented payload and reports provider acceptance accurately [CONTACT-R9, R14, R15]', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route('**/api/contact', async (route) => {
    payloads.push(JSON.parse(route.request().postData() ?? '{}') as Record<string, unknown>);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'accepted' }),
    });
  });
  await page.goto('/contact');
  const form = page.getByRole('form', { name: 'Contact form' });
  await fillValidForm(form);
  await form.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText(acceptedMessage)).toBeVisible();
  await expect(page.getByText(/We use your name, email, optional company and website/)).toBeVisible();

  expect(payloads).toHaveLength(1);
  expect(Object.keys(payloads[0]!).sort()).toEqual([
    'company', 'email', 'honeypot', 'message', 'name', 'submissionId', 'submittedAt', 'website',
  ]);
  expect(payloads[0]).toMatchObject({
    name: 'Taylor',
    email: 'taylor@example.com',
    company: '',
    website: '',
    message: 'I would like to discuss a website project.',
    honeypot: '',
  });
  expect(payloads[0]!.submissionId).toMatch(/^[a-f0-9-]{36}$/i);
  expect(Number.isSafeInteger(payloads[0]!.submittedAt)).toBe(true);
});

test('the browser reuses retry identity after a mocked rate limit [CONTACT-R14]', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route('**/api/contact', async (route) => {
    payloads.push(JSON.parse(route.request().postData() ?? '{}') as Record<string, unknown>);
    if (payloads.length === 1) {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'error', code: 'rate_limited', message: 'Too many attempts.' }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'accepted' }),
    });
  });
  await page.goto('/contact');
  const form = page.getByRole('form', { name: 'Contact form' });
  await fillValidForm(form);
  await form.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(form.locator('p[role="alert"]')).toContainText('Too many inquiries have been sent recently.');
  await form.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText(acceptedMessage)).toBeVisible();

  expect(payloads).toHaveLength(2);
  expect(payloads[1]!.submissionId).toBe(payloads[0]!.submissionId);
  expect(payloads[1]!.submittedAt).toBe(payloads[0]!.submittedAt);
});

test('a service form retains retry identity after whitespace-only edits [CONTACT-R14]', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route('**/api/contact', async (route) => {
    payloads.push(JSON.parse(route.request().postData() ?? '{}') as Record<string, unknown>);
    await route.fulfill({
      status: payloads.length === 1 ? 503 : 200,
      contentType: 'application/json',
      body: JSON.stringify(payloads.length === 1
        ? { status: 'error', code: 'email_service' }
        : { status: 'accepted' }),
    });
  });
  await page.goto('/services/accessibility');
  const form = page.getByRole('form', { name: 'Contact form' });
  await expect(page.getByText('Share a few details about your project.')).toBeVisible();
  await expect(page.getByText(/nothing is sent or saved/i)).toHaveCount(0);
  await fillValidForm(form);
  await form.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(form.locator('p[role="alert"]')).toContainText('could not confirm');
  await form.getByLabel('Name (required)').fill('Taylor ');
  await form.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText(acceptedMessage)).toBeVisible();
  expect(payloads).toHaveLength(2);
  expect(payloads[1]).toEqual(payloads[0]);
});

test('the form does not submit values with JavaScript disabled [CONTACT-R14, R15]', async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error('Playwright baseURL is required');
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  const submissions: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/contact') submissions.push(request.url());
  });

  await page.goto('/contact');
  await expect(page.getByText('JavaScript is required to use this form.')).toBeVisible();
  await page.getByLabel('Name (required)').fill('Taylor');
  await page.getByLabel('Email (required)').fill('taylor@example.com');
  await page.getByLabel('Email (required)').press('Enter');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  expect(new URL(page.url()).search).toBe('');
  expect(submissions).toEqual([]);
  await context.close();
});

for (const path of paths) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} has no axe violations in ${colorScheme} mode [CONTACT-R4, R7]`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      // Firefox crashes when the named-form role lookup and axe run on the same page.
      await expect(page.locator('main form')).toBeVisible();
      await expectNoA11yViolations(page);
    });
  }
}
