import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers/axe';

test('About page presents the founder and navigation without a Contact section [ABOUT-R1, ABOUT-R2, ABOUT-R3, ABOUT-R10, ABOUT-R11, CONTACT-R2]', async ({ page, isMobile }) => {
  expect((await page.goto('/about'))?.status()).toBe(200);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('About');
  const hero = main.getByRole('region', { name: 'About' });
  await expect(hero).toHaveCSS('background-image', /linear-gradient/);
  await expect(hero.locator('svg[aria-hidden="true"] path')).toHaveCount(1);
  await expect(hero.locator('[data-sanity*="path=sections:meet-kelly.body;"]')).not.toBeEmpty();
  await expect(hero.getByText("Wy'east offers custom design with a focus on fast, accessible, modern websites. The studio also works with search engine optimization (SEO), answer engine optimization (AEO), and generative engine optimization (GEO) to help make information easier to find and understand.", { exact: true })).toBeVisible();
  await expect(hero.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Our Mission', "Why Wy'east", 'Who We Are',
  ]);
  const split = main.locator('section[data-sanity*="path=sections:mission-and-why;"]');
  await expect(split).toHaveClass(/bg-background/);
  await expect(split.getByRole('heading', { name: 'Our Mission' })).toBeVisible();
  await expect(split.getByRole('heading', { name: "Why Wy'east" })).toBeVisible();
  await expect(split.getByText("Wy'east Digital Studio creates custom websites with accessibility and performance in mind, and helps make information easier to find and understand through thoughtful search, answer, and AI-focused content.", { exact: true })).toBeVisible();
  const story = main.getByRole('region', { name: 'Who We Are' });
  await expect(story).toHaveClass(/bg-background/);
  await expect(story).toHaveClass(/text-foreground/);
  await expect(story).toHaveCSS('background-image', 'none');
  await expect(story.locator('svg[aria-hidden="true"]')).toHaveCount(0);
  await expect(story.getByRole('heading', { level: 3, name: 'Kelly Gibbens' })).toBeVisible();
  await expect(story.getByText('Founder, Designer, Developer', { exact: true })).toBeVisible();
  await expect(story.getByText("Kelly Gibbens is the founder, designer, and developer of Wy'east Digital Studio. He brings more than 10 years of enterprise development experience to creating custom websites with accessibility and performance in mind.", { exact: true })).toBeVisible();
  await expect(story.locator('img')).toHaveCount(0);
  await expect(main.getByText(/95 or higher as a project target/i)).toHaveCount(0);
  await expect(main.getByRole('form', { name: 'Contact form' })).toHaveCount(0);
  await expect(main.getByRole('heading', { name: 'Take the next step' })).toHaveCount(0);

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
  expect(html).toContain('path=sections:mission-and-why');
  expect(html).toContain('path=sections:our-story');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`About has no axe violations in ${colorScheme} mode [ABOUT-R6]`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/about');
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(page);
  });
}
