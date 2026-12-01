import { describe, expect, it } from 'vitest';
import { evaluate, parse } from 'groq-js';
import pages from '../../../sanity/seed/pages.json';
import shell from '../../../sanity/seed/shell.json';
import { PAGE_QUERY, ROUTABLE_DOCS_QUERY } from '../queries';

describe('About fixture [ABOUT-R1, ABOUT-R2, ABOUT-R3, ABOUT-R4]', () => {
  it('uses the gradient hero, split content, and founder section without a contact section [ABOUT-R9, ABOUT-R10, ABOUT-R11]', async () => {
    const aboutPages = pages.filter((doc) => doc._type === 'page' && doc.slug?.current === 'about');
    expect(aboutPages).toHaveLength(1);
    const result = await evaluate(parse(PAGE_QUERY), { dataset: pages, params: { slug: 'about' } });
    const about = await result.get();
    expect(about).toMatchObject({
      _id: 'about',
      title: 'About',
      slug: 'about',
      sections: [
        {
          _key: 'meet-kelly',
          _type: 'gradientHeroSection',
          body: [
            { _key: 'services', style: 'normal', children: [expect.objectContaining({
              text: "Wy'east offers custom design with a focus on fast, accessible, modern websites. The studio also works with search engine optimization (SEO), answer engine optimization (AEO), and generative engine optimization (GEO) to help make information easier to find and understand.",
            })] },
          ],
        },
        {
          _key: 'mission-and-why',
          _type: 'splitTextSection',
          surface: 'background',
          items: [
            {
              _key: 'mission',
              heading: 'Our Mission',
              body: [{
                _key: 'mission-copy', style: 'normal',
                children: [expect.objectContaining({
                  text: "Wy'east Digital Studio creates custom websites with accessibility and performance in mind, and helps make information easier to find and understand through thoughtful search, answer, and AI-focused content.",
                })],
              }],
            },
            {
              _key: 'why-wyeast',
              heading: "Why Wy'east",
              body: [{
                _key: 'story', style: 'normal',
                children: [expect.objectContaining({
                  text: "After more than 10 years in enterprise development, Kelly started Wy'east to bring that experience to people who need a website. Based in the Portland metro area, the studio welcomes clients with different needs and considers projects on a case-by-case basis.",
                })],
              }],
            },
          ],
        },
        {
          _key: 'our-story',
          _type: 'richTextSection',
          surface: 'background',
          contentAlignment: 'left',
          showGradientPattern: false,
          heading: 'Who We Are',
          body: [{
            style: 'h3', children: [expect.objectContaining({ text: 'Kelly Gibbens' })],
          }, {
            style: 'normal', children: [expect.objectContaining({ text: 'Founder, Designer, Developer' })],
          }, {
            style: 'normal', children: [expect.objectContaining({
              text: "Kelly Gibbens is the founder, designer, and developer of Wy'east Digital Studio. He brings more than 10 years of enterprise development experience to creating custom websites with accessibility and performance in mind.",
            })],
          }],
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
