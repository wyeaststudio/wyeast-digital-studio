// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { defineConfig, resolveConfig, validateDocument, type Workspace } from 'sanity';
import { createClient } from 'next-sanity';
import { of } from 'rxjs';
import { schemaTypes } from './index';

let workspace: Workspace;
let unsubscribe: () => void;

beforeAll(async () => {
  const workspaces = await new Promise<Workspace[]>((resolve, reject) => {
    const subscription = resolveConfig(
      defineConfig({
        projectId: 'test1234',
        dataset: 'production',
        auth: {
          state: of({
            authenticated: false,
            currentUser: null,
            client: createClient({ projectId: 'test1234', dataset: 'production', apiVersion: '2026-07-05', useCdn: false }),
          }),
        },
        schema: { types: schemaTypes },
      }),
    ).subscribe({ next: resolve, error: reject });
    unsubscribe = () => subscription.unsubscribe();
  });
  workspace = workspaces[0];
});

afterAll(() => unsubscribe());

function richText(text: string) {
  return [{
    _key: 'paragraph',
    _type: 'block',
    style: 'normal',
    markDefs: [],
    children: [{ _key: 'text', _type: 'span', text, marks: [] }],
  }];
}

async function serviceMarkers(document: Record<string, unknown>) {
  return validateDocument({
    document: {
      _id: 'test-service',
      _type: 'service',
      _rev: 'test',
      _createdAt: '2026-11-28T00:00:00Z',
      _updatedAt: '2026-11-28T00:00:00Z',
      ...document,
    },
    workspace,
    getDocumentExists: async () => true,
  });
}

async function serviceErrors(document: Record<string, unknown>) {
  return (await serviceMarkers(document)).filter((marker) => marker.level === 'error');
}

function validService() {
  return {
    title: 'Accessibility',
    slug: { _type: 'slug', current: 'accessibility' },
    summary: 'Practical website accessibility guidance and improvements for small business teams.',
    introduction: richText('A plain-language introduction to accessibility support.'),
    benefits: richText('A more usable website for your customers.'),
    scope: richText('Clear scope and deliverables.'),
    process: richText('A practical process from discovery to implementation.'),
    faqs: [{ _key: 'faq', _type: 'reference', _ref: 'faq-service-accessibility' }],
    cta: { _type: 'labelledLink', label: 'Contact', link: { _type: 'siteLink', href: '/contact' } },
  };
}

describe('service document schema [SERVICES-R2, SERVICES-R3]', () => {
  it('accepts the uniform service fields', async () => {
    const errors = await serviceErrors(validService());
    expect(errors.filter((error) => error.path[0] !== 'slug')).toEqual([]);
  });

  it.each(['About', '/about', 'two words', 'two--hyphens', 'studio', 'services/web-design'])(
    'rejects invalid service slug %j',
    async (slug) => {
      const errors = await serviceErrors({ ...validService(), slug: { _type: 'slug', current: slug } });
      expect(errors.some((error) => error.path[0] === 'slug')).toBe(true);
    },
  );

  it('requires the uniform content and CTA', async () => {
    const errors = await serviceErrors({ title: 'Accessibility', slug: { _type: 'slug', current: 'accessibility' } });
    expect(errors.some((error) => error.path[0] === 'introduction')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'benefits')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'faqs')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'scope')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'process')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'summary')).toBe(true);
    expect(errors.some((error) => error.path[0] === 'cta')).toBe(true);
  });

  it('warns for long valid summaries but rejects summaries outside the required range', async () => {
    const markers = await serviceMarkers({ ...validService(), summary: 'a'.repeat(161) });
    expect(markers.filter((marker) => marker.path[0] === 'summary').map((marker) => marker.level)).toEqual(['warning']);
    for (const length of [69, 301]) {
      const errors = await serviceErrors({ ...validService(), summary: 'a'.repeat(length) });
      expect(errors.some((error) => error.path[0] === 'summary')).toBe(true);
    }
  });
});
