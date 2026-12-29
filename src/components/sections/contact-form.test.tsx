import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactFormClient } from './contact-form-client';
import { ContactFormContainer } from './contact-form-container';

vi.mock('server-only', () => ({}));

const fetchMock = vi.fn<typeof fetch>();
const validValues = {
  name: 'Taylor',
  email: 'taylor@example.com',
  company: '',
  website: '',
  message: 'I would like to discuss a website project.',
};

function enableDelivery() {
  vi.stubEnv('CONTACT_FORM_ENABLED', 'true');
  vi.stubEnv('CONTACT_FORM_SECRET', 'a'.repeat(64));
  vi.stubEnv('RESEND_API_KEY', 're_test_only');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://contact-test.upstash.io');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test_only_redis_token');
  vi.stubEnv('CONTACT_ALLOWED_ORIGINS', 'https://wyeast.studio');
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name (required)'), validValues.name);
  await user.type(screen.getByLabelText('Email (required)'), validValues.email);
  await user.type(screen.getByLabelText('Message (required)'), validValues.message);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe('Contact form [CONTACT-R2, R3, R4, R13–R16]', () => {
  it('renders only the approved fields in order [CONTACT-R4]', () => {
    render(<ContactFormClient deliveryAvailable={false} />);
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
    render(<ContactFormClient deliveryAvailable={false} />);

    await user.click(screen.getByRole('button', { name: 'Check my details' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter your name.');
    expect(screen.getByLabelText('Name (required)')).toHaveFocus();
    const errorId = screen.getByLabelText('Name (required)').getAttribute('aria-describedby')?.split(' ').find((id) => id.endsWith('-error'));
    expect(document.getElementById(errorId!)).toHaveClass('text-card-foreground');
    expect(screen.queryByText(/sent successfully/i)).not.toBeInTheDocument();
  });

  it('validates input locally and states that valid details are not sent or saved', async () => {
    const user = userEvent.setup();
    render(<ContactFormClient deliveryAvailable={false} />);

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
    render(<><ContactFormClient deliveryAvailable={false} /><ContactFormClient deliveryAvailable={false} /></>);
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
    const html = renderToStaticMarkup(<ContactFormClient deliveryAvailable={true} />);
    const notice = document.createElement('div');
    notice.innerHTML = html;
    const privacyNotice = notice.querySelector('p.mt-5');

    expect(html).toContain('type="button"');
    expect(html).not.toContain('type="submit"');
    expect(html).not.toMatch(/<(?:input|textarea)[^>]*\sname=/);
    expect(html).toContain('Send inquiry');
    expect(privacyNotice?.textContent).toBe(
      'We use your name, email, optional company and website, and message to respond to your inquiry. Resend processes the email sent to our studio. Upstash processes short-lived, pseudonymous rate-limit records to help prevent abuse; we do not store your inquiry in an application database. We keep inquiry messages in our mailbox for one month. Provider records are subject to their own retention policies. For privacy questions or deletion requests, email kelly.gibbens@wyeast.studio.',
    );
    expect(notice.querySelector('a[href="https://resend.com/legal/privacy-policy"]')).not.toBeNull();
    expect(notice.querySelector('a[href="https://upstash.com/trust/privacy"]')).not.toBeNull();
    expect(html).toContain('mailto:kelly.gibbens@wyeast.studio');
    expect(html).toContain('mailto:contact@wyeast.studio');
    expect(html).toContain('JavaScript is required to use this form.');
  });

  it('prevents an explicit native submit after hydration', () => {
    render(<ContactFormClient deliveryAvailable={false} />);
    const form = screen.getByRole('form', { name: 'Contact form' });

    expect(fireEvent.submit(form)).toBe(false);
  });

  it('uses the server availability wrapper and keeps the preview disabled by default [CONTACT-R13]', () => {
    vi.stubEnv('CONTACT_FORM_ENABLED', 'false');
    render(<ContactFormContainer />);
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check my details' })).toHaveAttribute('type', 'button');
  });

  it('keeps the preview when delivery is enabled with incomplete configuration [CONTACT-R13]', () => {
    vi.stubEnv('CONTACT_FORM_ENABLED', 'true');
    vi.stubEnv('CONTACT_FORM_SECRET', 'incomplete');
    render(<ContactFormContainer />);
    expect(screen.getByText('Development preview — this form cannot send or store your inquiry.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check my details' })).toHaveAttribute('type', 'button');
  });

  it('sends the exact documented payload and reports provider acceptance without promising delivery [CONTACT-R9, R14, R15]', async () => {
    enableDelivery();
    fetchMock.mockResolvedValue(Response.json({ status: 'accepted' }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Your inquiry was accepted by our email provider. This does not confirm inbox delivery.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/contact');
    expect(options).toMatchObject({ method: 'POST', cache: 'no-store', credentials: 'same-origin' });
    const payload = JSON.parse(String(options?.body)) as Record<string, unknown>;
    expect(Object.keys(payload).sort()).toEqual([
      'company', 'email', 'honeypot', 'message', 'name', 'submissionId', 'submittedAt', 'website',
    ]);
    expect(payload).toMatchObject({ ...validValues, honeypot: '' });
    expect(payload.submissionId).toMatch(/^[a-f0-9-]{36}$/i);
    expect(Number.isSafeInteger(payload.submittedAt)).toBe(true);
    expect(screen.getByRole('button', { name: 'Start a new inquiry' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name (required)')).toHaveAttribute('readonly');
  });

  it('blocks duplicate in-flight submissions synchronously [CONTACT-R14]', async () => {
    enableDelivery();
    let resolveRequest!: (response: Response) => void;
    fetchMock.mockImplementation(() => new Promise((resolve) => { resolveRequest = resolve; }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);
    const form = screen.getByRole('form', { name: 'Contact form' });

    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Sending your inquiry');
    expect(screen.getByRole('button', { name: 'Sending inquiry…' })).toBeDisabled();

    resolveRequest(Response.json({ status: 'accepted' }));
    expect(await screen.findByText(/does not confirm inbox delivery/)).toBeInTheDocument();
  });

  it('preserves values and retry identity after a rate limit, and announces server field errors [CONTACT-R14]', async () => {
    enableDelivery();
    fetchMock
      .mockResolvedValueOnce(Response.json(
        { status: 'error', code: 'rate_limited' },
        { status: 429, headers: { 'Retry-After': '60' } },
      ))
      .mockResolvedValueOnce(Response.json(
        { status: 'error', code: 'invalid_fields', errors: { email: 'Enter a valid email address.' } },
        { status: 400 },
      ));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);
    const name = screen.getByLabelText('Name (required)');

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many inquiries have been sent recently.');
    expect(name).toHaveValue(validValues.name);
    const firstPayload = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)) as Record<string, unknown>;

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.some((alert) => alert.textContent?.includes('Enter a valid email address.'))).toBe(true);
    const secondPayload = JSON.parse(String(fetchMock.mock.calls[1]![1]?.body)) as Record<string, unknown>;
    expect(secondPayload.submissionId).toBe(firstPayload.submissionId);
    expect(secondPayload.submittedAt).toBe(firstPayload.submittedAt);
    const email = screen.getByLabelText('Email (required)');
    expect(email).toHaveFocus();
    const errorId = email.getAttribute('aria-describedby')?.split(' ').find((id) => id.endsWith('-error'));
    expect(document.getElementById(errorId!)).toHaveTextContent('Enter a valid email address.');
  });

  it('starts a new retry identity when values change and retains input after a network failure [CONTACT-R14]', async () => {
    enableDelivery();
    fetchMock
      .mockRejectedValueOnce(new TypeError('network unavailable'))
      .mockResolvedValueOnce(Response.json({ status: 'accepted' }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Your details are still here; you can safely retry.');
    const firstPayload = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)) as Record<string, unknown>;
    const company = screen.getByLabelText('Company (optional)');
    await user.type(company, 'Acme Studio');
    expect(screen.getByLabelText('Name (required)')).toHaveValue(validValues.name);

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('status')).toHaveTextContent('does not confirm inbox delivery');
    const secondPayload = JSON.parse(String(fetchMock.mock.calls[1]![1]?.body)) as Record<string, unknown>;
    expect(secondPayload.submissionId).not.toBe(firstPayload.submissionId);
    expect(secondPayload.company).toBe('Acme Studio');
  });

  it('keeps retry identity when edits leave normalized values unchanged [CONTACT-R14]', async () => {
    enableDelivery();
    fetchMock
      .mockRejectedValueOnce(new TypeError('network unavailable'))
      .mockResolvedValueOnce(Response.json({ status: 'accepted' }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Your details are still here; you can safely retry.');
    const firstPayload = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)) as Record<string, unknown>;
    await user.type(screen.getByLabelText('Name (required)'), ' ');

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('status')).toHaveTextContent('does not confirm inbox delivery');
    const secondPayload = JSON.parse(String(fetchMock.mock.calls[1]![1]?.body)) as Record<string, unknown>;
    expect(secondPayload).toEqual(firstPayload);
  });

  it('offers an explicit new inquiry after acceptance [CONTACT-R14]', async () => {
    enableDelivery();
    fetchMock.mockResolvedValue(Response.json({ status: 'accepted' }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    await screen.findByRole('status');

    await user.click(screen.getByRole('button', { name: 'Start a new inquiry' }));
    expect(screen.getByLabelText('Name (required)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Send inquiry' })).toBeEnabled();
    expect(screen.queryByText(/does not confirm inbox delivery/)).not.toBeInTheDocument();
  });

  it('requires an explicit fresh attempt after the retry window expires [CONTACT-R14]', async () => {
    enableDelivery();
    fetchMock
      .mockResolvedValueOnce(Response.json(
        { status: 'error', code: 'expired_submission' },
        { status: 400 },
      ))
      .mockResolvedValueOnce(Response.json({ status: 'accepted' }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<ContactFormContainer />);
    await fillValidForm(user);

    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This attempt has expired. Check whether your earlier inquiry arrived before starting a new one.',
    );
    await user.type(screen.getByLabelText('Name (required)'), ' ');
    expect(screen.getByRole('alert')).toHaveTextContent('This attempt has expired.');
    fireEvent.submit(screen.getByRole('form', { name: 'Contact form' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Prepare a new attempt' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your earlier attempt may have been accepted. Check whether it arrived before sending a new inquiry.',
    );

    const firstPayload = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)) as Record<string, unknown>;
    await user.click(screen.getByRole('button', { name: 'Send inquiry' }));
    expect(await screen.findByText(/does not confirm inbox delivery/)).toBeInTheDocument();
    const secondPayload = JSON.parse(String(fetchMock.mock.calls[1]![1]?.body)) as Record<string, unknown>;
    expect(secondPayload.submissionId).not.toBe(firstPayload.submissionId);
  });
});
