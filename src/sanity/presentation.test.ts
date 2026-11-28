// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { presentationTool } from 'sanity/presentation';
import '../../sanity.config';

vi.mock('sanity/presentation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('sanity/presentation')>();
  return { ...actual, presentationTool: vi.fn(actual.presentationTool) };
});

describe('Presentation service mapping [SERVICES-R8]', () => {
  it('resolves service routes and supplies document preview locations', () => {
    const resolve = vi.mocked(presentationTool).mock.calls[0]?.[0]?.resolve;
    expect(resolve?.mainDocuments).toContainEqual({
      route: '/services/:slug',
      filter: '_type == "service" && slug.current == $slug',
    });

    const locations = resolve?.locations;
    if (!locations || typeof locations === 'function') throw new Error('Location mappings are missing');
    const service = locations.service;
    expect(service).toEqual(expect.objectContaining({ select: { title: 'title', slug: 'slug.current' } }));
    if (!service || typeof service === 'function' || !('resolve' in service) || typeof service.resolve !== 'function') {
      throw new Error('Service location resolver is missing');
    }
    expect(service.resolve({ title: 'Accessibility', slug: 'accessibility' })).toEqual({
      locations: [{ title: 'Accessibility', href: '/services/accessibility' }],
    });
    expect(service.resolve({ title: 'Untitled', slug: null })).toEqual({ locations: [] });
  });
});

describe('Presentation About mapping [ABOUT-R5]', () => {
  it('resolves the page and its preview location', () => {
    const resolve = vi.mocked(presentationTool).mock.calls[0]?.[0]?.resolve;
    expect(resolve?.mainDocuments).toContainEqual({
      route: '/:slug',
      filter: '_type == "page" && slug.current == $slug',
    });
    const locations = resolve?.locations;
    if (!locations || typeof locations === 'function') throw new Error('Location mappings are missing');
    const page = locations.page;
    if (!page || typeof page === 'function' || !('resolve' in page) || typeof page.resolve !== 'function') {
      throw new Error('Page location resolver is missing');
    }
    expect(page.resolve({ title: 'About', slug: 'about' })).toEqual({
      locations: [{ title: 'About', href: '/about' }],
    });
  });

  it('resolves the Contact fixture through the shared page route [CONTACT-R1, R6]', () => {
    const resolve = vi.mocked(presentationTool).mock.calls[0]?.[0]?.resolve;
    const locations = resolve?.locations;
    if (!locations || typeof locations === 'function') throw new Error('Location mappings are missing');
    const page = locations.page;
    if (!page || typeof page === 'function' || !('resolve' in page) || typeof page.resolve !== 'function') {
      throw new Error('Page location resolver is missing');
    }

    expect(page.resolve({ title: 'Contact', slug: 'contact' })).toEqual({
      locations: [{ title: 'Contact', href: '/contact' }],
    });
  });
});
