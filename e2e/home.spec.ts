import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

for (const theme of ['light', 'dark'] as const) {
  for (const width of [375, 768, 1280, 1920]) {
    test(`Home CTA reflows at ${width}px in ${theme} [HOME-R1, HOME-R4, CONTACT-R2]`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      const banner = page.getByRole('region', {
        name: 'Have a project in mind?',
      });
      const pattern = banner.locator('svg[viewBox="0 0 1435 548"]');
      const link = banner.getByRole('link', { name: 'View contact form' });
      await expect(pattern).toHaveAttribute('aria-hidden', 'true');
      await expect(link).toHaveAttribute('href', '/contact');
      const box = await link.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
  }
}

test.describe('Home [FOUND-R18]', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`Home image hero preserves contrast and responsive loading in ${theme} [HOME-R3, HOME-R10]`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      for (const width of [375, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const image = page.locator('main picture img');
        await expect(image).toHaveAttribute(
          'alt',
          'Trillium Lake Mt Hood Oregon at Sunset',
        );
        await expect(image).toHaveAttribute('loading', 'eager');
        await expect(image).toHaveAttribute('fetchpriority', 'high');
        await expect
          .poll(
            () =>
              image.evaluate(
                (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
              ),
            { timeout: 15_000 },
          )
          .toBe(true);
        await expect(async () => {
          const currentSrc = await image.evaluate(
            (img: HTMLImageElement) => img.currentSrc,
          );
          expect(currentSrc).not.toBe('');
          const current = new URL(currentSrc);
          expect(
            Number(current.searchParams.get('h')) /
              Number(current.searchParams.get('w')),
          ).toBeCloseTo(width < 1024 ? 2 : 0.7, 2);
        }).toPass({ timeout: 15_000 });
        const source = new URL(
          await image.evaluate((img: HTMLImageElement) => img.currentSrc),
        );
        expect(source.hostname).toBe('cdn.sanity.io');
        expect(source.pathname).toContain(
          '8f92158d079770ee8730a3a4e50d009aaa606f7a',
        );
        const ratio =
          Number(source.searchParams.get('h')) /
          Number(source.searchParams.get('w'));
        expect(ratio).toBeCloseTo(width < 1024 ? 2 : 0.7, 2);

        const contrast = await page
          .locator('main > section')
          .first()
          .evaluate((hero) => {
            const heading = hero.querySelector('h1');
            const body = hero.querySelector('h1 + p');
            if (!heading || !body)
              throw new Error('Hero contrast elements are missing');
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas is unavailable');
            const pixel = (color: string) => {
              context.clearRect(0, 0, 1, 1);
              context.fillStyle = color;
              context.fillRect(0, 0, 1, 1);
              return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
            };
            const luminance = (rgb: number[]) =>
              rgb
                .map((value) => {
                  const channel = value / 255;
                  return channel <= 0.04045
                    ? channel / 12.92
                    : ((channel + 0.055) / 1.055) ** 2.4;
                })
                .reduce(
                  (sum, channel, index) =>
                    sum + channel * [0.2126, 0.7152, 0.0722][index],
                  0,
                );
            return [heading, body].map((element) => {
              const style = getComputedStyle(element);
              const foreground = luminance(pixel(style.color));
              const outline = luminance(pixel(style.webkitTextStrokeColor));
              return {
                ratio:
                  (Math.max(foreground, outline) + 0.05) /
                  (Math.min(foreground, outline) + 0.05),
                strokeWidth: style.webkitTextStrokeWidth,
                paintOrder: style.paintOrder,
              };
            });
          });
        for (const text of contrast) {
          expect(text.strokeWidth).toBe('2px');
          expect(text.paintOrder).toMatch(/^stroke(?:\s|$)/);
          expect(text.ratio).toBeGreaterThanOrEqual(7);
        }
        const overlay = await page
          .locator('main picture + div')
          .evaluate((element) => {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas is unavailable');
            context.fillStyle = getComputedStyle(element).backgroundColor;
            context.fillRect(0, 0, 1, 1);
            return [...context.getImageData(0, 0, 1, 1).data];
          });
        expect(overlay.slice(0, 3)).toEqual([0, 0, 0]);
        expect(overlay[3] / 255).toBeCloseTo(0.5, 2);
      }
    });
  }

  test('shows a contact banner and one final contact form [HOME-R1, HOME-R4, CONTACT-R2]', async ({
    page,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('region', {
      name: 'Have a project in mind?',
    });
    const link = banner.getByRole('link', { name: 'View contact form' });
    await expect(link).toHaveAttribute('href', '/contact');
    await expect(banner.locator('svg[viewBox="0 0 1435 548"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expect(page.getByRole('form', { name: 'Contact form' })).toHaveCount(
      1,
    );
    await expect(
      page.locator('#booking').getByRole('form', { name: 'Contact form' }),
    ).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('has no WCAG A/AA violations in light mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expectNoA11yViolations(page);
  });

  test('has no WCAG A/AA violations in dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expectNoA11yViolations(page);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`hovered primary button keeps accessible contrast (${colorScheme}) [FOUND-R1]`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/');
      const heroLink = page
        .locator('main > section')
        .first()
        .getByRole('link', { name: 'View contact form', exact: true });
      await heroLink.hover();
      await expectNoA11yViolations(page, {
        include: 'main section:first-child a[href="/#booking"]',
        rules: ['color-contrast', 'color-contrast-enhanced'],
      });
    });
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`loads without console errors or hydration mismatches (${colorScheme}) [FOUND-R19]`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await page.emulateMedia({ colorScheme });
      await page.goto('/', { waitUntil: 'networkidle' });
      expect(errors).toEqual([]);
    });
  }
});
