import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SERVICE_QUERY_RESULT } from '../../../sanity.types';
import { withStega } from '@/test-utils/stega';
import { ServiceDetail } from './service-detail';

const richText = (text: string) => [{
  _key: 'paragraph',
  _type: 'block' as const,
  style: 'normal' as const,
  markDefs: [],
  children: [{ _key: 'text', _type: 'span' as const, text, marks: [] }],
}];

const service = {
  _id: 'service-accessibility',
  _type: 'service',
  title: 'Accessibility',
  slug: 'accessibility',
  summary: 'Practical accessibility guidance for clearer, more usable websites.',
  introduction: richText('A plain-language introduction.'),
  scope: richText('Scope and deliverables stay clear.'),
  process: richText('The process follows a practical sequence.'),
  faqs: [{
    _id: 'faq-accessibility',
    question: 'What does accessibility support include?',
    answer: richText('It includes practical website review and implementation guidance.'),
  }],
  cta: { label: 'Discuss your project', href: '/contact' },
  seo: null,
} as NonNullable<SERVICE_QUERY_RESULT>;

describe('ServiceDetail [SERVICES-R3, SERVICES-R4, SERVICES-R9, CONTACT-R2, R3]', () => {
  it('renders the uniform structure once and uses the shared development-only form', () => {
    render(<ServiceDetail service={service} />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Accessibility' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Scope and deliverables' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Process' })).toBeInTheDocument();
    expect(screen.getByText('What does accessibility support include?')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Explore accessibility for your project' })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Contact form' })).toBeInTheDocument();
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /booking|discuss/i })).not.toBeInTheDocument();
  });

  it('keeps the form when a draft has no CTA data and omits optional FAQ markup', () => {
    const { container } = render(<ServiceDetail service={{ ...service, cta: null, faqs: null }} />);
    expect(screen.getByRole('form', { name: 'Contact form' })).toBeInTheDocument();
    expect(container.querySelector('details')).not.toBeInTheDocument();
  });

  it('omits incomplete draft FAQs while retaining complete ones [SERVICES-R3, SERVICES-R8]', () => {
    const faq = service.faqs![0];
    render(<ServiceDetail service={{ ...service, faqs: [
      { ...faq, _id: 'empty-question', question: withStega('  ') },
      { ...faq, _id: 'empty-answer', answer: [] },
      { ...faq, _id: 'blank-answer', answer: richText(withStega('  ')) },
      faq,
    ] }} />);
    expect(screen.getAllByRole('group')).toHaveLength(1);
    expect(screen.getByText(faq.question!)).toBeInTheDocument();
  });
});
