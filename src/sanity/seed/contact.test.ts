import { describe, expect, it } from 'vitest';
import { evaluate, parse } from 'groq-js';
import pages from '../../../sanity/seed/pages.json';
import shell from '../../../sanity/seed/shell.json';
import { buildLlmsTxt } from '@/lib/seo/llms-txt';
import { absoluteUrl, resolveSite } from '@/lib/seo/site';
import { buildSitemap } from '@/lib/seo/sitemap';
import type { RoutableDoc } from '../loaders/seo';
import { PAGE_QUERY, PAGE_SLUGS_QUERY, ROUTABLE_DOCS_QUERY } from '../queries';

describe('Contact page fixture [CONTACT-R1, R5, R6]', () => {
  const contact = pages.find((document) => document._id === 'contact');

  it('uses one unique Contact slug and the page-builder contact section', async () => {
    expect(contact).toBeDefined();
    const contactSlug = contact && 'slug' in contact ? contact.slug?.current : undefined;
    expect(pages.filter((document) => document._type === 'page' && document.slug?.current === 'contact')).toHaveLength(1);
    expect(contactSlug).toBe('contact');

    const result = await evaluate(parse(PAGE_QUERY), { dataset: pages, params: { slug: 'contact' } });
    expect(await result.get()).toMatchObject({
      _id: 'contact',
      title: 'Contact',
      slug: 'contact',
      sections: [{
        _key: 'contact-form',
        _type: 'contactSection',
        heading: 'Ready to get started? Tell us about your project.',
      }],
    });
  });

  it('includes published indexable Contact in route and discovery queries, but excludes noindex or missing content', async () => {
    const params = { types: ['page'] };
    const query = parse(ROUTABLE_DOCS_QUERY);
    const visible = await (await evaluate(query, { dataset: contact ? [contact] : [], params })).get();
    const hidden = await (await evaluate(query, {
      dataset: contact ? [{ ...contact, seo: { ...contact.seo, noindex: true } }] : [],
      params,
    })).get();
    const missing = await (await evaluate(query, { dataset: [], params })).get();
    const slugs = await (await evaluate(parse(PAGE_SLUGS_QUERY), { dataset: contact ? [contact] : [] })).get();

    expect(visible).toEqual([expect.objectContaining({ slug: 'contact', title: 'Contact' })]);
    expect(hidden).toEqual([]);
    expect(missing).toEqual([]);
    expect(slugs).toEqual(['contact']);
  });

  it('keeps shell Contact links working and publishes Contact to sitemap and llms.txt [CONTACT-R1, R5]', () => {
    const navigation = shell.find((document) => document._id === 'navigation');
    if (!navigation) throw new Error('Navigation fixture is missing');

    expect(navigation.headerCta?.label).toBe('View contact form');
    expect(navigation.headerCta?.link.href).toBe('/contact');
    expect(navigation.headerLinks?.find((link) => link.label === 'Contact')?.link.href).toBe('/contact');
    expect(navigation.footerLinks?.find((link) => link.label === 'Contact')?.link.href).toBe('/contact');

    const docs: RoutableDoc[] = [{
      _type: 'page',
      slug: 'contact',
      _updatedAt: '2026-11-28T00:00:00Z',
      title: 'Contact',
      description: 'A development-only contact page preview.',
    }];
    expect(buildSitemap(docs, null).map((entry) => entry.url)).toContain(absoluteUrl('/contact'));
    expect(buildLlmsTxt({ site: resolveSite(null), docs })).toContain(
      `- [Contact](${absoluteUrl('/contact')}): A development-only contact page preview.`,
    );
  });

  it('uses the shared form in Home and Services but not About while keeping Home contact links targeted [CONTACT-R2, R3, ABOUT-R11]', () => {
    const sectionsFor = (id: string) => {
      const document = pages.find((item) => item._id === id);
      if (!document || !('sections' in document)) throw new Error(`Missing page-builder fixture: ${id}`);
      return document.sections ?? [];
    };
    const home = sectionsFor('homePage');
    const services = sectionsFor('services');
    const about = sectionsFor('about');

    expect(home.filter((section) => section._type === 'contactSection').map((section) => section._key)).toEqual(['booking-placeholder']);
    expect(home.find((section) => section._key === 'cta')).toMatchObject({
      _type: 'ctaBannerSection',
      surface: 'primary',
      showPattern: true,
      cta: { label: 'View contact form', link: { href: '/contact' } },
    });
    expect(services.find((section) => section._key === 'services-next-step')?._type).toBe('contactSection');
    expect(about.some((section) => section._type === 'contactSection')).toBe(false);

    const homeDocument = pages.find((document) => document._id === 'homePage');
    if (!homeDocument || !('sections' in homeDocument)) throw new Error('Home fixture is missing');
    const hero = homeDocument.sections?.find((section) => section._key === 'hero');
    if (!hero || !('primaryCta' in hero)) throw new Error('Home hero fixture is missing');
    expect(hero.primaryCta).toMatchObject({ label: 'View contact form', link: { href: '/#booking' } });
    expect(home.find((section) => section._key === 'booking-placeholder')).toMatchObject({ anchor: 'booking' });
  });
});
