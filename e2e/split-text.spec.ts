import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from '@playwright/test';
import { RichTextSection } from '../src/components/sections/rich-text-section';
import { SplitTextSection } from '../src/components/sections/split-text-section';
import { pageBuilderFixtures } from '../src/test-utils/page-builder';
import { expectNoA11yViolations } from './helpers/axe';

let sections: string;
test.beforeAll(async () => {
  const { about } = await pageBuilderFixtures();
  const split = about.sections?.[1];
  const story = about.sections?.[2];
  if (split?._type !== 'splitTextSection' || story?._type !== 'richTextSection') {
    throw new Error('Expected the About split and story fixture sections');
  }
  sections = renderToStaticMarkup(createElement(SplitTextSection, { section: split, headingId: 'split' }))
    + renderToStaticMarkup(createElement(RichTextSection, { section: story, headingId: 'story' }));
});

for (const theme of ['light', 'dark'] as const) {
  for (const width of [375, 768, 1280, 1920]) {
    test(`split text reflows at ${width}px in ${theme} [ABOUT-R6, ABOUT-R9, ABOUT-R10]`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto('/page-builder-demo');
      const { styles, fontClasses } = await page.evaluate(() => ({
        styles: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.outerHTML).join(''),
        fontClasses: document.documentElement.className.replace(/\bdark\b/g, ''),
      }));
      await page.setContent(`<!doctype html><html lang="en" class="${fontClasses} ${theme === 'dark' ? 'dark' : ''}"><head>${styles}</head><body><main><h1 class="sr-only">Page</h1>${sections}</main></body></html>`);
      await expect.poll(() => page.locator('link[rel="stylesheet"]').evaluateAll((links) =>
        links.length > 0 && links.every((link) => (link as HTMLLinkElement).sheet !== null),
      )).toBe(true);
      await page.evaluate(() => document.fonts.ready);

      const headings = page.locator('main h2');
      await expect(headings).toHaveText(['Our Mission', "Why Wy'east", 'Who We Are']);
      const columns = page.locator('main > section').first().locator('.grid > div');
      const first = await columns.nth(0).boundingBox();
      const second = await columns.nth(1).boundingBox();
      expect(first).not.toBeNull();
      expect(second).not.toBeNull();
      if (!first || !second) throw new Error('Split column headings are not visible');
      if (width < 1024) {
        expect(second.y).toBeGreaterThan(first.y + first.height);
        expect(second.x).toBe(first.x);
      } else {
        expect(second.x).toBeGreaterThan(first.x + first.width);
        expect(second.y).toBe(first.y);
      }
      const story = page.getByRole('region', { name: 'Who We Are' });
      await expect(story).toHaveClass(/bg-background/);
      await expect(story).toHaveClass(/text-foreground/);
      await expect(story).toHaveCSS('background-image', 'none');
      await expect(story.locator('svg[aria-hidden="true"]')).toHaveCount(0);
      await expect(story.getByRole('heading', { level: 3, name: 'Kelly Gibbens' })).toBeVisible();
      await expect(story.getByText('Founder, Designer, Developer', { exact: true })).toBeVisible();
      await expect(story.getByText("Kelly Gibbens is the founder, designer, and developer of Wy'east Digital Studio. He brings more than 10 years of enterprise development experience to creating custom websites with accessibility and performance in mind.", { exact: true })).toBeVisible();
      await expect(story.locator('img')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (browserName === 'firefox') {
        // Full Firefox axe coverage runs against the assembled About page.
        await expectNoA11yViolations(page, { include: 'main', rules: ['color-contrast'] });
      } else {
        await expectNoA11yViolations(page, { include: 'main' });
      }
    });
  }
}
