import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  for (const width of [375, 1280]) {
    test(`Services grid and form use the background surface at ${width}px in ${theme} [SERVICES-R1, SERVICES-R9, CONTACT-R2, PB-R10]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      const response = await page.goto('/services');
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/);

      const grid = page.getByRole('region', { name: 'Ways we can help' });
      await expect(grid).toHaveClass(/\bbg-background\b/);
      await expect(grid).toHaveClass(/\btext-foreground\b/);
      const cards = grid.locator('article');
      expect(await cards.count()).toBeGreaterThan(0);
      for (const card of await cards.all()) await expect(card).toHaveClass(/\bbg-card\b/);

      const contact = page.getByRole('region', { name: 'Take the next step' });
      await expect(contact).toHaveClass(/\bbg-background\b/);
      await expect(contact).toHaveClass(/\btext-foreground\b/);
      await expect(contact.getByRole('form', { name: 'Contact form' }).locator('..')).toHaveClass(/\bbg-card\b/);
    });
  }
}
