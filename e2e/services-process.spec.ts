import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  for (const width of [375, 1280]) {
    test(`Services process uses the primary pattern at ${width}px in ${theme} [PROCESS-R7, PB-R10, PB-R17]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      const response = await page.goto('/services');
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/);

      const section = page.getByRole('region', { name: 'From first conversation to launch.' });
      await expect(section).toHaveClass(/\bbg-primary\b/);
      await expect(section).toHaveClass(/\btext-primary-foreground\b/);
      await expect(section).toHaveAttribute('data-sanity', /path=sections:process;/);
      const pattern = section.locator('svg[viewBox="0 0 1435 548"]');
      await expect(pattern).toHaveAttribute('aria-hidden', 'true');
      await expect(pattern).toHaveCSS('opacity', '0.06');
      await expect(pattern).toHaveCSS('mix-blend-mode', 'soft-light');
      await expect(pattern.locator('path')).toHaveCount(1);
      await expect(pattern.locator('rect')).toHaveCount(0);
      await expect(section.locator('div[aria-hidden="true"].absolute')).toHaveCount(0);
      expect(await pattern.evaluate((element) =>
        getComputedStyle(element.querySelector('path')!).fill === getComputedStyle(element).color)).toBe(true);
      await expect.poll(() => section.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const patternBounds = element.querySelector('svg[viewBox="0 0 1435 548"]')?.getBoundingClientRect();
        return Boolean(patternBounds && patternBounds.x === bounds.x && patternBounds.y === bounds.y &&
          patternBounds.width === bounds.width && patternBounds.height === bounds.height);
      })).toBe(true);

      const cards = section.getByRole('listitem');
      await expect(cards).toHaveCount(4);
      for (const card of await cards.all()) await expect(card).toHaveClass(/\bbg-card\b/);
      const arrows = section.locator('.lucide-arrow-right');
      await expect(arrows).toHaveCount(3);
      for (const arrow of await arrows.all()) await expect(arrow).toHaveClass(/\btext-primary-foreground\b/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}
