import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Next regenerates the draft-mode cookie value on every build; read it from the build under test.
const previewModeId = (): string =>
  JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8')).preview.previewModeId;

test.describe('Draft mode [FOUND-R12, FOUND-R13]', () => {
  test('rejects enable requests without a valid preview secret', async ({ request }) => {
    const response = await request.get('/api/draft-mode/enable?sanity-preview-secret=invalid');
    expect([401, 500]).toContain(response.status());
  });

  test('public pages do not include Visual Editing', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).not.toContain('VisualEditing');
  });

  test('social cards are identical with and without a draft-mode cookie [SEO-R9]', async ({ request }) => {
    const published = await request.get('/og');
    const preview = await request.get('/og', { headers: { cookie: `__prerender_bypass=${previewModeId()}` } });
    expect(published.status()).toBe(200);
    expect(preview.status()).toBe(200);
    expect(preview.headers()['content-type']).toBe('image/png');
    expect((await preview.body()).equals(await published.body())).toBe(true);
  });

  test('draft mode renders Visual Editing, and the disable route exits', async ({ request, baseURL }) => {
    const headers = { cookie: `__prerender_bypass=${previewModeId()}` };
    const html = await (await request.get('/', { headers })).text();
    expect(html).toContain('VisualEditing');

    const exit = await request.get('/api/draft-mode/disable', { headers, maxRedirects: 0 });
    expect(exit.status()).toBe(307);
    expect(exit.headers().location).toBe(`${baseURL}/`);
  });

  test('draft mode renders the demo page with section editing attributes [PB-R7]', async ({ request }) => {
    const response = await request.get('/page-builder-demo', {
      headers: { cookie: `__prerender_bypass=${previewModeId()}` },
    });
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('VisualEditing');
    expect(html).toMatch(/<h1\b/);
    expect(html).toContain('data-sanity="id=page-builder-demo');
    expect(html).toContain('path=sections:hero');
    expect(html).toContain('"@type":"FAQPage"');
  });

  test('draft mode renders the Home CTA banner with section editing metadata [HOME-R1, HOME-R9]', async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error('Playwright baseURL is required');
    await context.addCookies([{ name: '__prerender_bypass', value: previewModeId(), url: baseURL }]);
    await page.goto('/');
    const banner = page.locator('section[data-sanity*="path=sections:cta;"]');
    await expect(banner.locator('a[href="/contact"]')).toHaveCount(1);
    await expect(banner.locator('svg[viewBox="0 0 1435 548"]')).toHaveCount(1);
    await expect(page.getByRole('form', { name: 'Contact form' })).toHaveCount(1);
  });

  test('draft mode renders the Home hero photo with section editing metadata [HOME-R3, HOME-R9]', async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error('Playwright baseURL is required');
    await context.addCookies([{ name: '__prerender_bypass', value: previewModeId(), url: baseURL }]);
    await page.goto('/');
    const hero = page.locator('section[data-sanity*="path=sections:hero;"]');
    const image = hero.locator('picture img');
    await expect(image).toHaveAttribute('alt', 'Trillium Lake Mt Hood Oregon at Sunset');
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(await image.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain('8f92158d079770ee8730a3a4e50d009aaa606f7a');
  });

  test('draft mode renders service benefits and FAQs with Visual Editing [SERVICES-R8, SERVICES-R13, SERVICES-R14]', async ({ request }) => {
    const response = await request.get('/services/accessibility', {
      headers: { cookie: `__prerender_bypass=${previewModeId()}` },
    });
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('VisualEditing');
    expect(html).toContain('id="service-benefits"');
    expect(html).toContain('id="service-faqs"');
  });
});
