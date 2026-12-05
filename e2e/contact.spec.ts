import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

const paths = [
  '/', '/contact', '/services',
  '/services/accessibility', '/services/high-performance', '/services/answer-engine-optimization',
  '/services/generative-engine-optimization', '/services/search-engine-optimization', '/services/local-business-websites',
] as const;
const labels = ['Name (required)', 'Email (required)', 'Company (optional)', 'Website (optional)', 'Message (required)'];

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
