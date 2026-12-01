import { describe, expect, it } from 'vitest';
import { evaluate, parse } from 'groq-js';
import pages from '../../../sanity/seed/pages.json';
import shell from '../../../sanity/seed/shell.json';
import services from '../../../sanity/seed/services.json';
import serviceFaqs from '../../../sanity/seed/service-faqs.json';
import { HOME_PAGE_QUERY, PAGE_QUERY, SERVICE_QUERY } from '../queries';

describe('Services page-builder and service seed fixtures [SERVICES-R1, SERVICES-R2, SERVICES-R7]', () => {
  it('places the same ordered process on Services without adding a Process destination [PROCESS-R1, PROCESS-R2, PROCESS-R3]', async () => {
    const [homeResult, servicesResult] = await Promise.all([
      evaluate(parse(HOME_PAGE_QUERY), { dataset: [...pages, ...services] }),
      evaluate(parse(PAGE_QUERY), {
        dataset: [...pages, ...services],
        params: { slug: 'services' },
      }),
    ]);
    const home = await homeResult.get();
    const overview = await servicesResult.get();
    if (!home || !overview) throw new Error('Home or Services fixture is missing');

    const homeProcess = home.sections.find((section: { _type: string }) => section._type === 'processStepsSection');
    const servicesProcess = overview.sections.find((section: { _type: string }) => section._type === 'processStepsSection');
    const sectionKeys = overview.sections.map((section: { _key: string }) => section._key);

    expect(sectionKeys.indexOf('process')).toBe(sectionKeys.indexOf('services-list') + 1);
    expect(sectionKeys.indexOf('process')).toBeLessThan(sectionKeys.indexOf('services-next-step'));
    expect(servicesProcess).toEqual({ ...homeProcess, surface: 'primary', showPattern: true });
    expect(homeProcess).toMatchObject({ surface: 'background', showPattern: null });
    expect(servicesProcess.steps.map((step: { title: string }) => step.title)).toEqual([
      'Discover and plan',
      'Design and build',
      'Test and refine',
      'Launch and hand over',
    ]);
    expect(overview.sections.find((section: { _key: string }) => section._key === 'services-next-step')).toMatchObject({
      _type: 'contactSection',
      heading: 'Take the next step',
      intro: 'Use this development preview to check your project details. Nothing is sent or saved.',
    });
    expect(pages.find((document) => document._type === 'page' && document.slug?.current === 'process')).toBeUndefined();

    const navigation = shell.find((document) => document._id === 'navigation');
    if (!navigation) throw new Error('Navigation fixture is missing');
    const headerItems = navigation.headerLinks?.flatMap((item) => [
      { label: item.label, href: item.link.href },
      ...(item.children?.map((child) => ({ label: child.label, href: child.link.href })) ?? []),
    ]) ?? [];
    const footerItems = navigation.footerLinks?.map((item) => ({ label: item.label, href: item.link.href })) ?? [];
    expect([...headerItems, ...footerItems].some(({ label, href }) => label === 'Process' || href === '/process')).toBe(false);
  });

  it('links the Services overview to every service fixture', async () => {
    const result = await evaluate(parse(PAGE_QUERY), {
      dataset: [...pages, ...services],
      params: { slug: 'services' },
    });
    const overview = await result.get();
    const cards = overview?.sections?.find((section: { _type: string }) => section._type === 'featureGridSection')?.cards;

    expect(overview).toMatchObject({ _type: 'page', title: 'Services', slug: 'services' });
    expect(cards).toHaveLength(services.length);
    expect(cards.map((card: { title: string; link: { label: string; href: string } }) => ({
      title: card.title,
      href: card.link.href,
      label: card.link.label,
    }))).toEqual(services.map((service) => ({
      title: service.title,
      href: `/services/${service.slug.current}`,
      label: 'Explore the service',
    })));
  });

  it('provides complete, distinct provisional benefits and FAQs for each service [SERVICES-R3, SERVICES-R4, SERVICES-R13, SERVICES-R14]', async () => {
    const results = await Promise.all(services.map(async (service) => {
      const result = await evaluate(parse(SERVICE_QUERY), {
        dataset: [...pages, ...services, ...serviceFaqs],
        params: { slug: service.slug.current },
      });
      return result.get();
    }));

    expect(results).toHaveLength(6);
    for (const service of results) {
      expect(service).toMatchObject({
        title: expect.any(String),
        summary: expect.any(String),
        introduction: expect.any(Array),
        benefits: expect.any(Array),
        scope: expect.any(Array),
        process: expect.any(Array),
        cta: { label: 'Contact', href: '/contact' },
        seo: { description: expect.any(String) },
      });
      expect(service.introduction[0].children[0].text).toContain('provisional');
      expect(service.benefits[0].children[0].text.trim()).not.toBe('');
      expect(service.faqs).toHaveLength(2);
      for (const faq of service.faqs) {
        expect(faq.question).toMatch(/\?$/);
        expect(faq.answer[0].children[0].text.trim()).not.toBe('');
      }
    }
    expect(new Set(results.map((service) => service.benefits[0].children[0].text)).size).toBe(6);
    expect(new Set(results.flatMap((service) => service.faqs.map((faq: { _id: string }) => faq._id))).size).toBe(12);
  });

  it('links all Home capability cards to the matching service routes and keeps navigation aligned [SERVICES-R7]', async () => {
    const homeResult = await evaluate(parse(HOME_PAGE_QUERY), { dataset: [...pages, ...services] });
    const home = await homeResult.get();
    const cards = home?.sections?.find((section: { _type: string }) => section._type === 'featureGridSection')?.cards;
    expect(cards).toHaveLength(6);
    expect(cards.map((card: { link: { label: string; href: string } }) => card.link)).toEqual(
      services.map((service) => ({
        label: 'Learn about this service',
        href: `/services/${service.slug.current}`,
      })),
    );

    const navigation = shell.find((document) => document._id === 'navigation');
    if (!navigation) throw new Error('Navigation fixture is missing');
    const serviceNav = navigation.headerLinks?.find((item) => item.label === 'Services');
    expect(serviceNav?.link?.href).toBe('/services');
    expect(serviceNav?.children?.map((item) => ({ label: item.label, href: item.link.href }))).toEqual(
      services.map((service) => ({ label: service.title, href: `/services/${service.slug.current}` })),
    );
  });
});
