import { expect, test } from '@playwright/test';
import services from '../sanity/seed/services.json';
import { expectNoA11yViolations } from './helpers/axe';

for (const fixture of services) {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [375, 1280]) {
      test(`published ${fixture.slug.current} at ${width}px in ${theme} [SERVICES-R8, SERVICES-R9, SERVICES-R12–R15]`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme });
        const response = await page.goto(`/services/${fixture.slug.current}`);
        expect(response?.status()).toBe(200);
        const sections = page.locator('article > section');
        await expect(sections).toHaveCount(5);
        await expect(sections.nth(0).getByRole('heading', { level: 1, name: fixture.title })).toBeVisible();
        await expect(sections.nth(1).getByRole('heading', { level: 2, name: `About ${fixture.title}` })).toBeVisible();
        await expect(sections.nth(2).getByRole('heading', { level: 2, name: `Benefits of ${fixture.title}` })).toBeVisible();
        for (const section of [sections.nth(0), sections.nth(2)]) {
          await expect(section).toHaveCSS('background-image', /linear-gradient/);
          await expect(section.locator('svg[aria-hidden="true"]')).toHaveCount(1);
        }
        expect(await sections.nth(3).locator('details').count()).toBeGreaterThan(0);
        const question = sections.nth(3).locator('summary').first();
        await question.focus();
        await page.keyboard.press('Enter');
        await expect(question.locator('..')).toHaveAttribute('open', '');
        await expect(sections.nth(4).getByRole('form', { name: 'Contact form' })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      });

      // Firefox can crash when axe follows layout interactions in the same page session.
      test(`published ${fixture.slug.current} accessibility at ${width}px in ${theme} [SERVICES-R9]`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(`/services/${fixture.slug.current}`);
        await page.evaluate(() => document.fonts.ready);
        await expectNoA11yViolations(page);
      });
    }
  }
}
