import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ContactFormContainer } from './contact-form-container';

describe('Contact form [CONTACT-R2, R3, R4]', () => {
  it('renders only the approved fields in order [CONTACT-R4]', () => {
    render(<ContactFormContainer />);
    const form = screen.getByRole('form', { name: 'Contact form' });
    expect(within(form).getAllByRole('textbox').map((field) => field.id.split('-').at(-1))).toEqual([
      'name', 'email', 'company', 'website', 'message',
    ]);
    expect(within(form).queryByLabelText(/project type/i)).not.toBeInTheDocument();
    expect(within(form).getByLabelText('Name (required)')).toBeRequired();
    expect(within(form).getByLabelText('Email (required)')).toBeRequired();
    expect(within(form).getByLabelText('Company (optional)')).not.toBeRequired();
    expect(within(form).getByLabelText('Website (optional)')).not.toBeRequired();
    expect(within(form).getByLabelText('Message (required)')).toBeRequired();
  });

  it('announces field errors and focuses the first invalid field without success messaging', async () => {
    const user = userEvent.setup();
    render(<ContactFormContainer />);

    await user.click(screen.getByRole('button', { name: 'Check my details' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter your name.');
    expect(screen.getByLabelText('Name (required)')).toHaveFocus();
    const errorId = screen.getByLabelText('Name (required)').getAttribute('aria-describedby')?.split(' ').find((id) => id.endsWith('-error'));
    expect(document.getElementById(errorId!)).toHaveClass('text-card-foreground');
    expect(screen.queryByText(/sent successfully/i)).not.toBeInTheDocument();
  });

  it('validates input locally and states that valid details are not sent or saved', async () => {
    const user = userEvent.setup();
    render(<ContactFormContainer />);

    await user.type(screen.getByLabelText('Name (required)'), 'Taylor');
    await user.type(screen.getByLabelText('Email (required)'), 'taylor@example.com');
    await user.type(screen.getByLabelText('Message (required)'), 'I would like to discuss a website project.');
    const form = screen.getByRole('form', { name: 'Contact form' });
    if (!(form instanceof HTMLFormElement)) throw new Error('Expected the Contact form element');
    expect([...new FormData(form).entries()]).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Check my details' }));

    expect(screen.getByText('Your details pass the preview checks. Nothing has been sent or saved.')).toHaveAttribute('role', 'status');
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
  });

  it('keeps form state and identifiers independent across instances', async () => {
    const user = userEvent.setup();
    render(<><ContactFormContainer /><ContactFormContainer /></>);
    const forms = screen.getAllByRole('form', { name: 'Contact form' });

    expect(forms).toHaveLength(2);
    const firstName = within(forms[0]!).getByLabelText('Name (required)');
    const secondName = within(forms[1]!).getByLabelText('Name (required)');
    expect(firstName.id).not.toBe(secondName.id);

    await user.click(within(forms[0]!).getByRole('button', { name: 'Check my details' }));
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(secondName).toHaveAttribute('aria-invalid', 'false');
  });

  it('renders a server-safe preview with no submit control or named data fields', () => {
    const html = renderToStaticMarkup(<ContactFormContainer />);

    expect(html).toContain('type="button"');
    expect(html).not.toContain('type="submit"');
    expect(html).not.toMatch(/<(?:input|textarea)[^>]*\sname=/);
    expect(html).toContain('Development preview — this form cannot send or store your inquiry.');
  });

  it('prevents an explicit native submit after hydration', () => {
    render(<ContactFormContainer />);
    const form = screen.getByRole('form', { name: 'Contact form' });

    expect(fireEvent.submit(form)).toBe(false);
  });
});
