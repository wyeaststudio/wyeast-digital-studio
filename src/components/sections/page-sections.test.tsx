import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createDataAttribute } from 'next-sanity';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { pageBuilderFixtures } from '@/test-utils/page-builder';
import { withStega } from '@/test-utils/stega';
import { faqPageForSections } from '@/lib/seo/json-ld';
import { PageSections } from './page-sections';
import type { PageSection } from './types';

vi.mock('server-only', () => ({}));

let fixtures: Awaited<ReturnType<typeof pageBuilderFixtures>>;
beforeAll(async () => { fixtures = await pageBuilderFixtures(); });
afterEach(() => vi.restoreAllMocks());

const renderPage = (sections: readonly PageSection[] | null) => render(
  <PageSections sections={sections} title="Demo page" documentId="demo" documentType="page" />,
);

describe('PageSections [PB-R7, PB-R8, PB-R9, PB-R18, PB-R22, PB-R23]', () => {
  it('renders all eight seeded blocks in order and produces server-only HTML with one h1', () => {
    const { container } = renderPage(fixtures.demo.sections);
    const sections = [...container.querySelectorAll('section')];
    expect(sections).toHaveLength(8);
    expect(sections.map((section) => section.getAttribute('data-sanity'))).toEqual(fixtures.demo.sections!.map((section) =>
      createDataAttribute({ id: 'demo', type: 'page', projectId: 'test1234', dataset: 'production', baseUrl: '/studio' })(['sections', { _key: section._key }]),
    ));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const levels = [...container.querySelectorAll('h1,h2,h3,h4')].map((heading) => Number(heading.tagName.slice(1)));
    levels.slice(1).forEach((level, index) => expect(level).toBeLessThanOrEqual(levels[index] + 1));
    const html = renderToStaticMarkup(
      <PageSections sections={fixtures.demo.sections} title="Demo" documentId="demo" documentType="page" />,
    );
    expect(html).toContain('<figure');
    expect(html).toContain('<details');
    expect(html).not.toContain('<script');
  });

  it('renders the Home CTA banner, one contact form and FAQ order matching JSON-LD [HOME-R1, HOME-R4, HOME-R6, CONTACT-R2, R3]', () => {
    const { container } = renderPage(fixtures.home.sections);
    expect(container.querySelectorAll('section')).toHaveLength(7);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Thoughtful websites. Built to help your business grow.');
    expect(screen.getByRole('heading', { name: 'Have a project in mind?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Let's talk about your website" })).toBeInTheDocument();
    expect(screen.getAllByRole('form', { name: 'Contact form' })).toHaveLength(1);
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
    const banner = screen.getByRole('region', { name: 'Have a project in mind?' });
    expect(within(banner).getByRole('link', { name: 'View contact form' })).toHaveAttribute('href', '/contact');
    expect(banner.querySelector('svg[viewBox="0 0 1435 548"]')).toBeInTheDocument();
    expect(container.querySelector('section:first-child a[href="/#booking"]')).toBeInTheDocument();
    expect(container.querySelector('#booking')).toBeInTheDocument();
    expect(screen.queryByText(/booking details|scheduling details|booking is coming soon/i)).not.toBeInTheDocument();
    expect([...container.querySelectorAll('summary')].map((node) => node.textContent)).toEqual(
      faqPageForSections(fixtures.home.sections)?.mainEntity.map((question) => question.name),
    );
  });

  it('uses the Home photo treatment without changing other image heroes [HOME-R3, HOME-R10]', () => {
    const hero = fixtures.demo.sections?.[0];
    if (!hero || hero._type !== 'heroSection') throw new Error('Expected seeded image hero');
    const home = render(<PageSections sections={[hero]} title="Home" documentId="homePage" documentType="homePage" />);
    expect(home.container.querySelector('picture + div')).toHaveClass('bg-home-hero-overlay');
    expect(home.container.querySelector('picture + div')).not.toHaveClass('bg-linear-to-r');
    expect(home.container.querySelector('section')).toHaveClass('text-semantic-foreground');
    expect(home.container.querySelector('h1')).toHaveClass('[-webkit-text-stroke:2px_var(--semantic-background)]', '[paint-order:stroke_fill]');
    home.unmount();
    const page = renderPage([hero]);
    expect(page.container.querySelector('picture + div')).toHaveClass('bg-linear-to-r', 'from-background/95', 'via-background/95', 'to-background/90');
    expect(page.container.querySelector('picture + div')).not.toHaveClass('bg-home-hero-overlay');
    expect(page.container.querySelector('h1')).not.toHaveClass('[-webkit-text-stroke:2px_var(--semantic-background)]');
  });

  it('keeps the shared Services form but omits it from About [CONTACT-R2, R3, ABOUT-R11]', () => {
    const services = renderPage(fixtures.services.sections);
    expect(services.container.querySelectorAll('form')).toHaveLength(1);
    expect(services.container.querySelector('[data-sanity*="path=sections:services-next-step;"]')).toBeInTheDocument();
    services.unmount();
    const about = renderPage(fixtures.about.sections);
    expect(about.container.querySelector('form')).not.toBeInTheDocument();
    expect(about.container.textContent).not.toMatch(/booking details|scheduling details/i);
  });

  it('renders the Services grid on the background surface while keeping its cards on card [SERVICES-R1, PB-R10]', () => {
    renderPage(fixtures.services.sections);
    const region = screen.getByRole('region', { name: 'Ways we can help' });
    expect(region).toHaveClass('bg-background', 'text-foreground');
    expect(region.querySelectorAll('article').length).toBeGreaterThan(0);
    region.querySelectorAll('article').forEach((card) => expect(card).toHaveClass('bg-card', 'text-card-foreground'));
  });

  it('renders the Services form section on the background surface and its form on a card [CONTACT-R2, PB-R10]', () => {
    renderPage(fixtures.services.sections);
    const region = screen.getByRole('region', { name: 'Take the next step' });
    expect(region).toHaveClass('bg-background', 'text-foreground');
    expect(screen.getByRole('form', { name: 'Contact form' }).parentElement).toHaveClass('bg-card', 'text-card-foreground');
  });

  it('renders the Contact page section with Visual Editing data and an accessible form [CONTACT-R1, R4, R6, R7]', () => {
    const { container } = renderPage(fixtures.contact.sections);
    const section = container.querySelector('section');

    expect(section).toHaveAttribute('data-sanity', expect.stringContaining('path=sections:contact-form;'));
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(container.querySelector('header')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Ready to get started? Tell us about your project.' })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Contact form' })).toBeInTheDocument();
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('preserves Contact field edit metadata and the primary surface foreground [CONTACT-R6, R7]', () => {
    const contact = fixtures.contact.sections?.find((section) => section._type === 'contactSection');
    if (!contact) throw new Error('Expected seeded Contact section');
    const heading = withStega('Contact heading');
    const intro = withStega('Contact introduction');
    const { container } = renderPage([{ ...contact, heading, intro, surface: 'primary' }]);
    const section = container.querySelector('section');
    const headingElement = section?.querySelector('h1');
    const introElement = headingElement?.nextElementSibling;

    expect(headingElement?.textContent).toBe(heading);
    expect(introElement?.textContent).toBe(intro);
    expect(section).toHaveClass('bg-primary', 'text-primary-foreground');
    expect(introElement).not.toHaveClass('text-muted-foreground');
  });

  it('uses the fallback page heading for an incomplete first contact section and h2 for a later one [CONTACT-R1, R6]', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const contact = fixtures.contact.sections?.find((section) => section._type === 'contactSection');
    if (!contact) throw new Error('Expected seeded Contact section');
    renderPage([{ ...contact, _key: 'incomplete', heading: null }, contact]);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Demo page' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: contact.heading! })).toBeInTheDocument();
  });

  it('skips unknown, incomplete and misplaced blocks, while supplying one fallback h1', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const valid = fixtures.demo.sections!;
    const hero = valid[0];
    if (hero._type !== 'heroSection') throw new Error('Expected seeded hero');
    const sections: PageSection[] = [
      // @ts-expect-error Future CMS types must not break the renderer.
      { _type: 'futureSection', _key: 'unknown' },
      { ...hero, _key: 'incomplete', heading: null },
      hero,
      valid[1],
    ];
    const { container } = renderPage(sections);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Demo page');
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(log).toHaveBeenCalledTimes(3);
  });

  it('skips a hero missing its required image rather than losing the page h1', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const first = fixtures.demo.sections![0];
    if (first._type !== 'heroSection') throw new Error('Expected seeded hero');
    renderPage([{ ...first, image: null }, ...fixtures.demo.sections!.slice(1)]);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Demo page');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('renders the gradient hero with editable title and introduction [PB-R7, PB-R9, PB-R25]', () => {
    const intro = fixtures.services.sections?.find((section) => section._type === 'gradientHeroSection');
    if (!intro) throw new Error('Expected Services introduction');
    const { container } = render(
      <PageSections sections={[{ ...intro, anchor: 'intro' }]} title="Services" documentId="services" documentType="page" />,
    );
    const region = screen.getByRole('region', { name: 'Services' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(region).toHaveAttribute('id', 'intro');
    expect(region).toHaveAttribute('data-sanity', expect.stringContaining('path=sections:services-intro;'));
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-sanity', expect.stringContaining('path=title;'));
    expect(region.querySelector('[data-sanity*="path=sections:services-intro.body;"]')).toBeInTheDocument();
    expect(region).toHaveTextContent('Thoughtful websites bring clear design');
    expect(region.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('header')).not.toBeInTheDocument();
  });

  it('renders the About introduction in the shared gradient hero [ABOUT-R1, ABOUT-R6, ABOUT-R7]', () => {
    const { container } = render(
      <PageSections sections={fixtures.about.sections} title="About" documentId="about" documentType="page" />,
    );
    const region = screen.getByRole('region', { name: 'About' });
    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeInTheDocument();
    expect(region.querySelector('h2')).not.toBeInTheDocument();
    expect(region).toHaveClass('bg-linear-to-br', 'from-primary', 'to-primary-hover');
    expect(region).toHaveTextContent('Wy\'east offers custom design with a focus on fast, accessible, modern websites.');
    expect(container).not.toHaveTextContent('95 or higher as a project target');
    expect(region.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
    expect(container.querySelector('header')).not.toBeInTheDocument();
  });

  it('places the split Mission and Why section before the founder section [ABOUT-R1, ABOUT-R2, ABOUT-R6, ABOUT-R9, ABOUT-R10, ABOUT-R11]', () => {
    const { container } = render(
      <PageSections sections={fixtures.about.sections} title="About" documentId="about" documentType="page" />,
    );
    const headings = [...container.querySelectorAll('section h1, section h2')].map((heading) => heading.textContent);
    expect(headings).toEqual(['About', 'Our Mission', "Why Wy'east", 'Who We Are']);
    const split = screen.getByRole('heading', { name: 'Our Mission' }).closest('section');
    expect(split).toContainElement(screen.getByRole('heading', { name: "Why Wy'east" }));
    expect(split).toHaveClass('bg-background', 'text-foreground');
    expect(split).toHaveTextContent(
      "Wy'east Digital Studio creates custom websites with accessibility and performance in mind, and helps make information easier to find and understand through thoughtful search, answer, and AI-focused content.",
    );
    const story = screen.getByRole('region', { name: 'Who We Are' });
    expect(story).toHaveClass('bg-background', 'text-foreground');
    expect(story).not.toHaveClass('bg-linear-to-br');
    expect(story.querySelector('svg[aria-hidden="true"]')).not.toBeInTheDocument();
    expect(story).toContainElement(screen.getByRole('heading', { level: 3, name: 'Kelly Gibbens' }));
    expect(story).toHaveTextContent('Founder, Designer, Developer');
    expect(story).toHaveTextContent("Kelly Gibbens is the founder, designer, and developer of Wy'east Digital Studio. He brings more than 10 years of enterprise development experience to creating custom websites with accessibility and performance in mind.");
    expect(story.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders two editable split-text columns in order with nested headings [ABOUT-R5, ABOUT-R9]', () => {
    const split: PageSection = {
      _type: 'splitTextSection', _key: 'split', anchor: null, surface: 'background',
      items: [
        {
          _type: 'splitTextItem', _key: 'first', heading: 'First',
          body: [{ _type: 'block', _key: 'p', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's', text: 'First text', marks: [] }] }],
        },
        {
          _type: 'splitTextItem', _key: 'second', heading: 'Second',
          body: [{ _type: 'block', _key: 'h', style: 'h3', markDefs: [], children: [{ _type: 'span', _key: 's', text: 'More detail', marks: [] }] }],
        },
      ],
    };
    const { container } = renderPage([split]);
    expect(screen.getAllByRole('heading', { level: 2 }).map((node) => node.textContent)).toEqual(['First', 'Second']);
    expect(screen.getByRole('heading', { level: 3, name: 'More detail' })).toBeInTheDocument();
    expect(container.querySelector('section')).toHaveAttribute('data-sanity', expect.stringContaining('path=sections:split;'));
    expect(container.querySelector('section')).not.toHaveAttribute('aria-labelledby');
  });

  it('skips an incomplete split-text section in draft content [ABOUT-R9]', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderPage([{ _type: 'splitTextSection', _key: 'split', anchor: null, surface: null, items: [
      { _type: 'splitTextItem', _key: 'one', heading: 'First', body: null },
    ] }]);
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(log).toHaveBeenCalledOnce();
  });

  it('maps a Home gradient hero title to site settings and skips misplaced heroes [PB-R7, PB-R9, PB-R25]', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const gradientHero: PageSection = { _type: 'gradientHeroSection', _key: 'gradient', anchor: null, surface: null, body: null };
    const { unmount } = render(
      <PageSections sections={[gradientHero]} title="Home title" documentId="homePage" documentType="homePage" />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-sanity', expect.stringContaining('path=homeTitle;'));
    unmount();
    renderPage([fixtures.demo.sections![1], gradientHero]);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Demo page');
    expect(log).toHaveBeenCalledOnce();
  });

  it.each([
    { heading: null, styles: ['h3', 'h4', 'h3'] as const, expected: [1, 2, 3, 2] },
    { heading: null, styles: ['h4', 'h4', 'h3', 'h4'] as const, expected: [1, 2, 2, 2, 3] },
    { heading: 'Details', styles: ['h3', 'h4', 'h3'] as const, expected: [1, 2, 3, 4, 3] },
    { heading: 'Details', styles: ['h4', 'h4', 'h3', 'h4'] as const, expected: [1, 2, 3, 3, 3, 4] },
  ])('normalizes editor-created prose $styles with section heading $heading [PB-R9, PB-R19]', ({ heading, styles, expected }) => {
    const section = fixtures.demo.sections!.find((item) => item._type === 'richTextSection');
    if (!section) throw new Error('Expected seeded rich text');
    const { container } = renderPage([{
      ...section,
      heading,
      body: styles.map((style, index) => ({
        _type: 'block', _key: String(index), style, markDefs: [],
        children: [{ _type: 'span', _key: 'text', text: `Body heading ${index}`, marks: [] }],
      })),
    }]);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect([...container.querySelectorAll('h1,h2,h3,h4')].map((node) => Number(node.tagName.slice(1)))).toEqual(expected);
    expect(screen.getByText('Body heading 0')).toHaveClass(styles[0] === 'h4' ? 'text-xl' : 'text-2xl');
  });

  it('handles empty content with the page title', () => {
    renderPage(null);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Demo page');
  });

  it('skips missing required content for each block without throwing', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const contactSection = fixtures.contact.sections?.find((section) => section._type === 'contactSection');
    if (!contactSection) throw new Error('Expected seeded Contact section');
    const incomplete = fixtures.demo.sections!.map((section): PageSection => {
      switch (section._type) {
        case 'heroSection': return { ...section, image: null };
        case 'gradientHeroSection': return { ...section, _key: '' };
        case 'trustBarSection': return { ...section, items: null };
        case 'featureGridSection': return { ...section, cards: null };
        case 'ctaBannerSection': return { ...section, cta: null };
        case 'contactSection': return { ...section, heading: null };
        case 'processStepsSection': return { ...section, steps: null };
        case 'faqSection': return { ...section, items: null };
        case 'richTextSection': return { ...section, body: null };
        case 'splitTextSection': return { ...section, items: null };
        case 'testimonialsSection': return { ...section, items: null };
      }
    });
    incomplete.push({ ...contactSection, heading: null });
    const { container } = renderPage(incomplete);
    expect(container.querySelector('section')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Demo page');
    expect(log).toHaveBeenCalledTimes(9);
  });
});
