import { describe, expect, it } from 'vitest';
import { evaluate, parse } from 'groq-js';
import pages from '../../../sanity/seed/pages.json';
import shell from '../../../sanity/seed/shell.json';
import services from '../../../sanity/seed/services.json';
import { HOME_PAGE_QUERY, PAGE_QUERY, SERVICE_QUERY } from '../queries';

describe('Services page-builder and service seed fixtures [SERVICES-R1, SERVICES-R2, SERVICES-R7]', () => {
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

  it('provides complete, explicitly provisional detail fixtures with the booking placeholder [SERVICES-R3, SERVICES-R4]', async () => {
    const results = await Promise.all(services.map(async (service) => {
      const result = await evaluate(parse(SERVICE_QUERY), {
        dataset: [...pages, ...services],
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
        scope: expect.any(Array),
        process: expect.any(Array),
        cta: { label: 'Booking details coming soon', href: '/#booking' },
        seo: { description: expect.any(String) },
      });
      expect(service.introduction[0].children[0].text).toContain('provisional');
    }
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
