import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from '@playwright/test';
import { GradientHeroSection } from '../src/components/sections/gradient-hero-section';
import { pageBuilderFixtures } from '../src/test-utils/page-builder';
import { expectNoA11yViolations } from './helpers/axe';

let hero: string;
let aboutHero: string;
test.beforeAll(async () => {
  const { services, about } = await pageBuilderFixtures();
  const section = services.sections?.[0];
  if (section?._type !== 'gradientHeroSection' || !services.title) throw new Error('Expected Services gradient hero fixture');
  hero = renderToStaticMarkup(createElement(GradientHeroSection, {
    section,
    title: services.title,
    headingId: 'services-intro-heading',
    titleDataAttribute: 'title',
    bodyDataAttribute: 'body',
  }));
  const aboutSection = about.sections?.[0];
  if (aboutSection?._type !== 'gradientHeroSection' || !about.title) throw new Error('Expected About gradient hero fixture');
  aboutHero = renderToStaticMarkup(createElement(GradientHeroSection, {
    section: aboutSection,
    title: about.title,
    headingId: 'about-intro-heading',
    titleDataAttribute: 'title',
    bodyDataAttribute: 'body',
  }));
});

test('vector has transparent background and a colored pattern [PB-R25]', async ({ page }) => {
  await page.goto('/services');
  const svg = page.getByRole('region', { name: 'Services' }).locator('svg[aria-hidden="true"]');
  const pixels = await svg.evaluate(async (element) => {
    const source = new XMLSerializer().serializeToString(element);
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1435;
    canvas.height = 548;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable');
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    let colored = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) transparent++;
      if (data[i] === 255) colored++;
    }
    return { transparent, colored };
  });
  expect(pixels.transparent).toBeGreaterThan(0);
  expect(pixels.colored).toBeGreaterThan(0);
});

for (const theme of ['light', 'dark'] as const) {
  for (const width of [375, 768, 1280, 1920]) {
    test(`About gradient hero is readable and accessible at ${width}px in ${theme} [ABOUT-R1, ABOUT-R6, ABOUT-R7]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto('/page-builder-demo');
      const { styles, fontClasses } = await page.evaluate(() => ({
        styles: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.outerHTML).join(''),
        fontClasses: document.documentElement.className.replace(/\bdark\b/g, ''),
      }));
      await page.setContent(`<!doctype html><html lang="en" class="${fontClasses} ${theme === 'dark' ? 'dark' : ''}"><head>${styles}</head><body><main>${aboutHero}</main></body></html>`);
      await page.evaluate(() => document.fonts.ready);

      const region = page.getByRole('region', { name: 'About' });
      await expect(region.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
      await expect(region.getByRole('heading', { level: 2 })).toHaveCount(0);
      await expect(region.getByText(/Wy'east offers custom design with a focus on fast, accessible, modern websites/)).toBeVisible();
      await expect(region).toHaveCSS('background-image', /linear-gradient/);
      const pattern = region.locator('svg[aria-hidden="true"]');
      await expect(pattern.locator('path')).toHaveCount(1);
      await expect(pattern).toHaveCSS('opacity', '0.06');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expectNoA11yViolations(page, { include: 'main' });
    });
  }
}

for (const theme of ['light', 'dark'] as const) {
  for (const width of [320, 375, 768, 1280, 1920]) {
    test(`gradient hero reflows and is accessible at ${width}px in ${theme} [PB-R9, PB-R25]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto('/page-builder-demo');
      const { styles, fontClasses } = await page.evaluate(() => ({
        styles: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.outerHTML).join(''),
        fontClasses: document.documentElement.className.replace(/\bdark\b/g, ''),
      }));
      await page.setContent(`<!doctype html><html lang="en" class="${fontClasses} ${theme === 'dark' ? 'dark' : ''}"><head>${styles}</head><body><main>${hero}</main></body></html>`);
      await page.evaluate(() => document.fonts.ready);

      const section = page.getByRole('region', { name: 'Services' });
      await expect(section.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(section.getByText(/Thoughtful websites bring clear design/)).toBeVisible();
      await expect(section).toHaveCSS('background-image', /linear-gradient/);
      const pattern = section.locator('svg[aria-hidden="true"]');
      await expect(pattern.locator('path')).toHaveCount(1);
      await expect(pattern.locator('rect')).toHaveCount(0);
      await expect(pattern).toHaveCSS('opacity', '0.06');
      await expect.poll(() => section.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const pattern = element.querySelector('svg[aria-hidden="true"]')?.getBoundingClientRect();
        return Boolean(pattern && pattern.x === bounds.x && pattern.y === bounds.y &&
          pattern.width === bounds.width && pattern.height === bounds.height);
      })).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expectNoA11yViolations(page, { include: 'main' });
    });
  }

  for (const width of [375, 1280]) {
    test(`Services page shows the gradient hero at ${width}px in ${theme} [SERVICES-R1, SERVICES-R9, SERVICES-R11]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      const response = await page.goto('/services');
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/);

      const main = page.getByRole('main');
      const heroSection = main.getByRole('region', { name: 'Services' });
      await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(heroSection).toHaveCSS('background-image', /linear-gradient/);
      const patternLayer = heroSection.locator('svg[aria-hidden="true"]');
      await expect(patternLayer.locator('path')).toHaveCount(1);
      await expect(patternLayer.locator('rect')).toHaveCount(0);
      await expect(patternLayer).toHaveCSS('opacity', '0.06');
      await expect(patternLayer).toHaveCSS('mix-blend-mode', 'soft-light');
      await expect(patternLayer).toHaveAttribute('viewBox', '0 0 1435 548');
      await expect(heroSection.locator('div[aria-hidden="true"].absolute')).toHaveCount(0);
      expect(await patternLayer.evaluate((element) =>
        getComputedStyle(element.querySelector('path')!).fill === getComputedStyle(element).color)).toBe(true);
      await expect(heroSection.locator('[data-sanity*="path=sections:services-intro.body;"]')).not.toBeEmpty();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test(`Services page has no axe violations in ${theme} [SERVICES-R9, SERVICES-R11]`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('/services');
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(page);
  });
}
