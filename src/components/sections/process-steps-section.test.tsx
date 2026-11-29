import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProcessStepsSection } from './process-steps-section';
import type { BlockData } from './types';

const section: BlockData<'processStepsSection'> = {
  _type: 'processStepsSection', _key: 'process', anchor: null, surface: 'background', showPattern: null,
  heading: 'Our process', intro: 'A clear path.',
  steps: ['Audit', 'Build', 'Launch'].map((title, index) => ({
    _key: String(index), title, description: `${title} with care.`, icon: 'target',
  })),
};

describe('ProcessStepsSection [PB-R9, PB-R17]', () => {
  it('renders numbered steps in an ol, h3 titles and decorative connecting arrows', () => {
    const { container } = render(<ProcessStepsSection headingId="process" section={section} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Our process');
    expect(screen.getByText('A clear path.')).toBeInTheDocument();
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items.map((item) => within(item).getByRole('heading', { level: 3 }).textContent)).toEqual(['Audit', 'Build', 'Launch']);
    items.forEach((item, index) => expect(item).toHaveTextContent(`Step 0${index + 1}`));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const arrows = container.querySelectorAll('.lucide-arrow-right');
    expect(arrows).toHaveLength(2);
    arrows.forEach((arrow) => expect(arrow).toHaveAttribute('aria-hidden', 'true'));
  });

  it('renders the decorative pattern only for opted-in primary surfaces [PROCESS-R7, PB-R10]', () => {
    const { container, rerender } = render(<ProcessStepsSection headingId="process" section={{ ...section, surface: 'primary', showPattern: true }} />);
    const region = screen.getByRole('region', { name: 'Our process' });
    expect(region).toHaveClass('bg-primary', 'text-primary-foreground');
    expect(region.querySelector('svg[viewBox="0 0 1435 548"]')).toHaveAttribute('aria-hidden', 'true');
    expect(region.querySelector('li')).toHaveClass('bg-card', 'text-card-foreground');
    expect(container.querySelector('.lucide-arrow-right')).toHaveClass('text-primary-foreground');

    rerender(<ProcessStepsSection headingId="process" section={{ ...section, surface: 'primary' }} />);
    expect(region.querySelector('svg[viewBox="0 0 1435 548"]')).not.toBeInTheDocument();
    rerender(<ProcessStepsSection headingId="process" section={{ ...section, surface: 'card', showPattern: true }} />);
    expect(region.querySelector('svg[viewBox="0 0 1435 548"]')).not.toBeInTheDocument();
    expect(container.querySelector('.lucide-arrow-right')).toHaveClass('text-card-foreground');
  });
});
