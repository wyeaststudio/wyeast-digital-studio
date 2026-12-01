import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { getCliClient } from 'sanity/cli';
import { stegaClean } from 'next-sanity';
import pages from '../sanity/seed/pages.json';

const dataset = 'test-about-008';
const testId = 'about-008-e2e';
const testSlug = `about-008-e2e-${Date.now()}`;
const url = 'http://localhost:3211';
const secret = process.env.SANITY_REVALIDATE_SECRET;

if (process.env.NEXT_PUBLIC_SANITY_DATASET !== dataset || !process.argv.includes('--confirm-test-document-deletion')) {
  throw new Error('Use test-about-008 and explicitly confirm deletion of the temporary test documents.');
}
if (!secret) throw new Error('SANITY_REVALIDATE_SECRET is required for the local test server.');

const client = getCliClient({ apiVersion: '2026-07-05' }).withConfig({
  dataset,
  perspective: 'raw',
  useCdn: false,
});
const about = pages.find((doc) => doc._id === 'about');
if (!about?.slug || !about.sections || !about.seo) throw new Error('About fixture is incomplete.');
const fixture = { ...about, slug: about.slug, sections: about.sections, seo: about.seo };
function getHeroIntroductionSpan(section: unknown): { text: string; setText: (value: string) => void } | undefined {
  if (
    typeof section !== 'object' || section === null ||
    !('_type' in section) || section._type !== 'gradientHeroSection' ||
    !('body' in section) || !Array.isArray(section.body)
  ) return;
  const [block]: unknown[] = section.body;
  if (typeof block !== 'object' || block === null || !('children' in block) || !Array.isArray(block.children)) return;
  const [span]: unknown[] = block.children;
  if (
    typeof span !== 'object' || span === null ||
    !('_type' in span) || span._type !== 'span' ||
    !('text' in span)
  ) return;
  const text = span.text;
  if (typeof text !== 'string') return;
  return { text, setText: (value) => { span.text = value; } };
}

const publishedHeroIntroduction = getHeroIntroductionSpan(fixture.sections[0]);
if (!publishedHeroIntroduction) throw new Error('About hero introduction is missing.');
const publishedIntroduction = publishedHeroIntroduction.text;
const draftIntroduction = 'Draft-only About introduction for lifecycle verification.';
const owned = new Map<string, string>();

async function create(document: typeof fixture) {
  const created = await client.create<{ _id: string; _type: string }>(document);
  owned.set(created._id, created._rev);
}

async function removeOwned(id: string) {
  const rev = owned.get(id);
  if (!rev) return;
  await client.transaction()
    .patch(id, (patch) => patch.ifRevisionId(rev).set({ _type: 'page' }))
    .delete(id)
    .commit();
  owned.delete(id);
}

async function invalidate(slug: string) {
  const body = JSON.stringify({ _type: 'page', slug });
  const timestamp = Date.now();
  const signature = createHmac('sha256', secret!)
    .update(`${timestamp}.${body}`).digest('base64url');
  const response = await fetch(`${url}/api/revalidate`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'sanity-webhook-signature': `t=${timestamp},v1=${signature}`,
    },
    body,
  });
  if (!response.ok) throw new Error(`Revalidation failed with HTTP ${response.status}`);
}

async function waitFor(description: string, check: () => Promise<boolean>, details?: () => string) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for ${description}${details ? `: ${details()}` : ''}`);
}

async function main() {
  const ids = ['drafts.about', testId, `drafts.${testId}`];
  const conflicts = await client.fetch<Array<{ _id: string }>>(
    '*[_id in $ids || slug.current == $slug]{_id}',
    { ids, slug: testSlug },
  );
  if (conflicts.length) throw new Error(`Test documents already exist: ${conflicts.map((doc) => doc._id).join(', ')}`);
  console.log(`Testing the isolated route /${testSlug}`);

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    const previewModeId = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8')).preview.previewModeId;
    const preview = await browser.newContext();
    await preview.addCookies([{ name: '__prerender_bypass', value: previewModeId, url }]);
    const previewPage = await preview.newPage();

    await page.goto(`${url}/about`);
    assert.equal(await page.locator('main h1').textContent(), 'About');

    const draft = structuredClone(fixture);
    draft._id = 'drafts.about';
    const draftHeroIntroduction = getHeroIntroductionSpan(draft.sections[0]);
    if (!draftHeroIntroduction) throw new Error('About hero introduction is missing.');
    draftHeroIntroduction.setText(draftIntroduction);
    await create(draft);

    await previewPage.goto(`${url}/about`);
    const draftHeroParagraphs = await previewPage.getByRole('region', { name: 'About' }).locator('p').allTextContents();
    assert.deepEqual(stegaClean(draftHeroParagraphs), [draftIntroduction]);
    await page.reload();
    const publishedHeroParagraphs = await page.getByRole('region', { name: 'About' }).locator('p').allTextContents();
    assert.deepEqual(stegaClean(publishedHeroParagraphs), [publishedIntroduction]);

    const testDraft = structuredClone(fixture);
    testDraft._id = `drafts.${testId}`;
    testDraft.slug.current = testSlug;
    await create(testDraft);
    const previewResponse = await previewPage.goto(`${url}/${testSlug}`);
    assert.equal(previewResponse?.status(), 200);
    assert.equal(stegaClean(await previewPage.locator('main h1').textContent()), 'About');

    async function visibleInDiscovery() {
      const responses = await Promise.all([
        context.request.get(`${url}/sitemap.xml`),
        context.request.get(`${url}/llms.txt`),
      ]);
      for (const response of responses) {
        if (!response.ok()) throw new Error(`Discovery endpoint returned HTTP ${response.status()}`);
      }
      return Promise.all(responses.map(async (response) => {
        const text = await response.text();
        if (!/https?:\/\/[^/\s<)]+\/about(?:<\/loc>|\))/.test(text)) throw new Error('Existing About entry is missing from discovery.');
        return text.includes(`/${testSlug}`);
      }));
    }

    await invalidate(testSlug);
    await waitFor('draft-only page exclusion', async () => {
      const response = await page.goto(`${url}/${testSlug}`);
      const discovery = await visibleInDiscovery();
      return response?.status() === 404 && discovery.every((visible) => !visible);
    });

    const published = structuredClone(testDraft);
    published._id = testId;
    const created = await client.create<{ _id: string; _type: string }>(published);
    owned.set(created._id, created._rev);
    const publishedDocs = await client.withConfig({ perspective: 'published' }).fetch<Array<{ _id: string }>>(
      '*[_type == "page" && slug.current == $slug && seo.noindex != true]{_id}',
      { slug: testSlug },
    );
    assert.deepEqual(publishedDocs.map((doc) => doc._id), [testId]);
    await invalidate(testSlug);
    let indexedState = '';
    async function isIndexed() {
      const response = await page.goto(`${url}/${testSlug}`);
      const robotsEntries = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')));
      const robots = robotsEntries[0];
      const discovery = await visibleInDiscovery();
      const heading = await page.locator('main h1').first().textContent();
      indexedState = JSON.stringify({ status: response?.status(), robotsEntries, discovery, heading });
      return response?.status() === 200 && !robots?.includes('noindex') && discovery.every(Boolean);
    }
    await waitFor('published page and discovery inclusion', isIndexed, () => indexedState);

    const hidden = await client.patch(testId).ifRevisionId(created._rev).set({ 'seo.noindex': true }).commit();
    owned.set(testId, hidden._rev);
    await invalidate(testSlug);
    await waitFor('noindex page and discovery exclusion', async () => {
      const response = await page.goto(`${url}/${testSlug}`);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      const discovery = await visibleInDiscovery();
      return response?.status() === 200 && Boolean(robots?.includes('noindex')) && discovery.every((visible) => !visible);
    });

    const indexed = await client.patch(testId).ifRevisionId(hidden._rev).set({ 'seo.noindex': false }).commit();
    owned.set(testId, indexed._rev);
    const indexedDocs = await client.withConfig({ perspective: 'published' }).fetch<Array<{ _id: string }>>(
      '*[_type in $types && defined(slug.current) && seo.noindex != true && slug.current == $slug]{_id}',
      { types: ['page', 'service'], slug: testSlug },
    );
    assert.deepEqual(indexedDocs.map((doc) => doc._id), [testId]);
    await invalidate(testSlug);
    await waitFor('re-indexed page and discovery inclusion', isIndexed, () => indexedState);

    await removeOwned(testId);
    await invalidate(testSlug);
    await waitFor('unpublished page and discovery exclusion', async () => {
      const response = await page.goto(`${url}/${testSlug}`);
      const discovery = await visibleInDiscovery();
      return response?.status() === 404 && discovery.every((visible) => !visible);
    });
    await preview.close();
    console.log('Passed [ABOUT-R4, ABOUT-R5]: draft isolation, noindex, publication, unpublication, and revalidation.');
  } finally {
    await browser.close();
    for (const id of [...owned.keys()].reverse()) await removeOwned(id);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
