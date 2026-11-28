import { describe, expect, it } from 'vitest';
import { evaluate, parse } from 'groq-js';
import pages from '../../../sanity/seed/pages.json';
import shell from '../../../sanity/seed/shell.json';
import { PAGE_QUERY, ROUTABLE_DOCS_QUERY } from '../queries';

describe('About fixture [ABOUT-R1, ABOUT-R2, ABOUT-R3, ABOUT-R4]', () => {
  it('uses the existing page builder and booking placeholder', async () => {
    const aboutPages = pages.filter((doc) => doc._type === 'page' && doc.slug?.current === 'about');
    expect(aboutPages).toHaveLength(1);
    const result = await evaluate(parse(PAGE_QUERY), { dataset: pages, params: { slug: 'about' } });
    const about = await result.get();
    expect(about).toMatchObject({
      _id: 'about',
      title: 'About',
      slug: 'about',
      sections: [
        { _key: 'meet-kelly', _type: 'richTextSection', heading: 'Meet Kelly' },
        { _key: 'why-wyeast', _type: 'richTextSection', heading: 'Why Wy\'east' },
        { _key: 'approach', _type: 'richTextSection', heading: 'A thoughtful foundation' },
        {
          _key: 'about-next-step',
          _type: 'ctaBannerSection',
          cta: { label: 'Booking details coming soon', href: '/#booking' },
        },
      ],
    });
    const navigation = shell.find((doc) => doc._id === 'navigation');
    expect(navigation?.headerLinks?.find((link) => link.label === 'About')?.link.href).toBe('/about');
    expect(navigation?.footerLinks?.find((link) => link.label === 'About')?.link.href).toBe('/about');
  });

  it('includes an indexable About document and excludes it when noindex or missing', async () => {
    const about = pages.find((doc) => doc._id === 'about');
    if (!about) throw new Error('About fixture is missing');
    const query = parse(ROUTABLE_DOCS_QUERY);
    const params = { types: ['page'] };
    const visible = await (await evaluate(query, { dataset: [about], params })).get();
    const hidden = await (await evaluate(query, {
      dataset: [{ ...about, seo: { ...about.seo, noindex: true } }],
      params,
    })).get();
    const missing = await (await evaluate(query, { dataset: [], params })).get();
    expect(visible).toEqual([expect.objectContaining({ slug: 'about' })]);
    expect(hidden).toEqual([]);
    expect(missing).toEqual([]);
  });
});
