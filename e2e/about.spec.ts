import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

test('About page presents the story, navigation, and shared Contact form [ABOUT-R1, ABOUT-R2, ABOUT-R3, CONTACT-R2]', async ({ page, isMobile }) => {
  expect((await page.goto('/about'))?.status()).toBe(200);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('About');
  const hero = main.getByRole('region', { name: 'About' });
  await expect(hero).toHaveCSS('background-image', /linear-gradient/);
  await expect(hero.locator('svg[aria-hidden="true"] path')).toHaveCount(1);
  await expect(hero.locator('[data-sanity*="path=sections:meet-kelly.body;"]')).not.toBeEmpty();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Meet Kelly', "Why Wy'east", 'A thoughtful foundation', 'Take the next step',
  ]);
  await expect(main.getByText(/founder, designer, and developer/i)).toBeVisible();
  await expect(main.getByText(/95 or higher as a project target, not a guarantee/i)).toBeVisible();
  await expect(main.getByRole('form', { name: 'Contact form' })).toBeVisible();
  await expect(main.getByText('Development preview — this form cannot send or store your inquiry.')).toBeVisible();

  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About', exact: true })).toHaveAttribute('href', '/about');
  if (isMobile) await page.getByRole('button', { name: 'Close menu' }).click();
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'About', exact: true })).toHaveAttribute('href', '/about');
});

test('About metadata and discovery use the published page [ABOUT-R4, ABOUT-R5]', async ({ page, request }) => {
  await page.goto('/about');
  await expect(page).toHaveTitle(/^About Wy'east Digital Studio \| /);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/about$/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Meet Kelly Gibbens/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /About Wy'east/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https?:\/\//);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('meta[name="robots"]').first()).not.toHaveAttribute('content', /noindex/);
  expect(await page.content()).not.toContain('VisualEditing');
  for (const path of ['/sitemap.xml', '/llms.txt']) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/https?:\/\/[^/\s)]+\/about/);
  }
});

test('About draft preview exposes section editing [ABOUT-R5]', async ({ request }) => {
  const previewModeId = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8')).preview.previewModeId;
  const response = await request.get('/about', {
    headers: { cookie: `__prerender_bypass=${previewModeId}` },
  });
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('VisualEditing');
  expect(html).toContain('data-sanity="id=about');
  expect(html).toContain('path=sections:meet-kelly');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`About has no axe violations in ${colorScheme} mode [ABOUT-R6]`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/about');
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(page);
  });
}
