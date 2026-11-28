import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SERVICE_QUERY_RESULT } from '../../../sanity.types';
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

describe('ServiceDetail [SERVICES-R3, SERVICES-R4, SERVICES-R9]', () => {
  it('renders the uniform structure once and forces the approved booking placeholder CTA', () => {
    render(<ServiceDetail service={service} />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Accessibility' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Scope and deliverables' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Process' })).toBeInTheDocument();
    expect(screen.getByText('What does accessibility support include?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Discuss your project' })).toHaveAttribute('href', '/#booking');
    expect(document.querySelector('form')).not.toBeInTheDocument();
  });

  it('uses a clear fallback label and omits optional FAQ markup when none exist', () => {
    const { container } = render(<ServiceDetail service={{ ...service, cta: null, faqs: null }} />);
    expect(screen.getByRole('link', { name: 'Discuss this service' })).toHaveAttribute('href', '/#booking');
    expect(container.querySelector('details')).not.toBeInTheDocument();
  });
});
