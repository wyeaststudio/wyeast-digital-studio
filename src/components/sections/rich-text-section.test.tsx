import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { withStega } from '@/test-utils/stega';
import { RichTextSection } from './rich-text-section';
import type { BlockData } from './types';

const section: BlockData<'richTextSection'> = {
  _type: 'richTextSection', _key: 'text', anchor: 'details', surface: 'background', heading: 'More details', contentAlignment: null, showGradientPattern: null,
  body: [{
    _type: 'block', _key: 'p', style: 'normal', markDefs: [],
    children: [{ _type: 'span', _key: 's', text: 'Readable content.', marks: [] }],
  }],
};

describe('RichTextSection [PB-R19]', () => {
  it('labels the region with its optional h2 and limits the prose line length', () => {
    render(<RichTextSection section={section} headingId="details-heading" />);
    const region = screen.getByRole('region', { name: 'More details' });
    expect(region).toHaveAttribute('id', 'details');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('More details');
    expect(screen.getByText('Readable content.').parentElement?.parentElement).toHaveClass('max-w-prose');
  });

  it('omits the heading and label when absent', () => {
    const { container } = render(<RichTextSection section={{ ...section, heading: null }} headingId="details-heading" />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(container.querySelector('section')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByText('Readable content.')).toBeInTheDocument();
  });

  it('supports an opt-in left-aligned primary surface without centering its content [ABOUT-R10]', () => {
    render(<RichTextSection section={{ ...section, surface: 'primary', contentAlignment: 'left' }} headingId="details-heading" />);
    const region = screen.getByRole('region', { name: 'More details' });
    expect(region).toHaveClass('bg-primary', 'text-primary-foreground');
    expect(region.firstElementChild).not.toHaveClass('max-w-prose');
    expect(screen.getByText('Readable content.').parentElement).toHaveClass('max-w-prose');
  });

  it('only shows the hero gradient and decorative pattern when enabled on the primary surface [ABOUT-R10]', () => {
    const { container, rerender } = render(<RichTextSection section={{ ...section, surface: 'primary', showGradientPattern: true }} headingId="details-heading" />);
    const region = screen.getByRole('region', { name: 'More details' });
    expect(region).toHaveClass('bg-linear-to-br', 'from-primary', 'to-primary-hover', 'text-primary-foreground');
    expect(region.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();

    rerender(<RichTextSection section={{ ...section, surface: 'primary' }} headingId="details-heading" />);
    expect(container.querySelector('section')).not.toHaveClass('bg-linear-to-br');
    expect(container.querySelector('svg')).not.toBeInTheDocument();

    rerender(<RichTextSection section={{ ...section, surface: 'background', showGradientPattern: true }} headingId="details-heading" />);
    expect(container.querySelector('section')).not.toHaveClass('bg-linear-to-br');
    expect(container.querySelector('svg')).not.toBeInTheDocument();

    rerender(<RichTextSection section={{ ...section, surface: withStega('primary') as 'primary', showGradientPattern: true }} headingId="details-heading" />);
    expect(container.querySelector('section')).toHaveClass('bg-linear-to-br');
    expect(container.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
  });
});
