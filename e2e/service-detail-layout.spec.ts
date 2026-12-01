import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { evaluate, parse } from 'groq-js';
import { expect, test } from '@playwright/test';
import type { SERVICE_QUERY_RESULT } from '../sanity.types';
import services from '../sanity/seed/services.json';
import serviceFaqs from '../sanity/seed/service-faqs.json';
import { ServiceDetail } from '../src/components/sections/service-detail';
import { SERVICE_QUERY } from '../src/sanity/queries';
import { expectNoA11yViolations } from './helpers/axe';

for (const fixture of services) {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [375, 1280]) {
      test(`${fixture.slug.current} detail layout at ${width}px in ${theme} [SERVICES-R9, SERVICES-R12–R15]`, async ({ page }) => {
        const result = await evaluate(parse(SERVICE_QUERY), {
          dataset: [...services, ...serviceFaqs],
          params: { slug: fixture.slug.current },
        });
        const service: SERVICE_QUERY_RESULT = await result.get();
        if (!service) throw new Error(`Missing service fixture: ${fixture.slug.current}`);
        const markup = renderToStaticMarkup(createElement(ServiceDetail, { service }));

        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto('/page-builder-demo');
        const { styles, fontClasses } = await page.evaluate(() => ({
          styles: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.outerHTML).join(''),
          fontClasses: document.documentElement.className.replace(/\bdark\b/g, ''),
        }));
        await page.setContent(`<!doctype html><html lang="en" class="${fontClasses} ${theme === 'dark' ? 'dark' : ''}"><head>${styles}</head><body><main>${markup}</main></body></html>`);
        await page.evaluate(() => document.fonts.ready);

        const sections = page.locator('article > section');
        await expect(sections).toHaveCount(5);
        await expect(sections.nth(0).getByRole('heading', { level: 1, name: fixture.title })).toBeVisible();
        await expect(sections.nth(1).getByRole('heading', { level: 2, name: `About ${fixture.title}` })).toBeVisible();
        await expect(sections.nth(2).getByRole('heading', { level: 2, name: `Benefits of ${fixture.title}` })).toBeVisible();
        for (const section of [sections.nth(0), sections.nth(2)]) {
          await expect(section).toHaveCSS('background-image', /linear-gradient/);
          await expect(section.locator('svg[aria-hidden="true"]')).toHaveCount(1);
        }
        await expect(sections.nth(3).getByRole('heading', { name: 'Service FAQs' })).toBeVisible();
        const question = sections.nth(3).locator('summary').first();
        await question.focus();
        await page.keyboard.press('Enter');
        await expect(question.locator('..')).toHaveAttribute('open', '');
        await expect(sections.nth(4).getByRole('form', { name: 'Contact form' })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      });
    }
  }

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
        expect(await sections.nth(3).locator('details').count()).toBeGreaterThan(0);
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
