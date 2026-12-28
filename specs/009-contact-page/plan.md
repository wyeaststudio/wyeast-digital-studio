# 009 — Contact page: Plan

**Status:** Approved — live inquiry amendment (2026-12-28) · **Spec:** [spec.md](./spec.md)

## Live inquiry implementation (approved 2026-12-28)

This amendment implements approved CONTACT-R9–R16 and supersedes preview-only technical restrictions below only after plan and task approval. It does not authorize service provisioning, real email, DNS changes, dataset writes, or release setup. Keep the existing preview as the default until live collection is explicitly enabled.

### Architecture and dependencies

- Add a Node.js `POST /api/contact` Route Handler using standard Web Request/Response APIs. A route is preferable to a Server Action here because it permits explicit streamed body-size enforcement and a small, testable JSON contract. The endpoint remains public; origin checks are not authentication.
- Keep the presentational form free of business logic. Move the current client container into a narrow client module, and use the existing container entry point as a server wrapper that passes only public availability and approved disclosure text. Reuse it in both page-builder and service-detail sections without changing Sanity schemas or content.
- Reuse and extend `src/lib/contact-validation.ts` for field rules, including the approved Email and Website length limits. Add a server-only contact module for configuration, bounded request parsing, trusted-address extraction, Redis limits, and email delivery. Split only if its size warrants it; do not introduce a generic service framework.
- Use native `fetch` for the Resend and Upstash REST APIs, with explicit timeouts, disabled caching, rejected redirects, bounded response reads, runtime response guards, and no automatic retries. These are small fixed JSON integrations; no email rendering, Redis connection pool, or additional validation framework is needed.
- **Proposed new runtime dependency:** `server-only`, to enforce that provider credentials and integration code cannot be imported into client bundles. Declare it directly rather than relying on a transitive package. No Resend, Redis, rate-limit, CAPTCHA, or analytics SDK is proposed.
- Add `Cache-Control: no-store` to API responses. Preserve existing CSP and headers; neither integration runs in the browser, so no additional browser origins are required.

### Request flow and error contract

1. Require explicitly enabled delivery and complete valid server configuration. Otherwise return `503` without invoking either provider.
2. Match Origin exactly against an explicit server-configured allowlist. Reject absent, null, malformed, credential-bearing, or untrusted origins with `403`; never derive the allowlist from Host, forwarded host, or incoming Origin.
3. Determine a trusted client network address, normalize its representation, and derive an HMAC-SHA-256 digest using Node's established crypto implementation and a dedicated server secret.
4. Before reading the request body or contacting Resend, atomically account for both client and global attempts in Redis. Invalid content types, malformed or oversized bodies, invalid fields, and honeypots consume the attempt budget. Requests already rejected for unavailable configuration, untrusted origin, or untrusted address never reach delivery.
5. Accept only `application/json`, allowing its standard charset parameter. Read at most 16 KiB from the request stream, cancel on overflow, impose a read timeout, and reject invalid UTF-8/JSON or a non-object body. Reject unsupported content encodings. Content-Length may reject an obviously oversized request early but is not the enforcement mechanism.
6. Require the exact five string fields plus documented `honeypot`, `submissionId` (UUID), and `submittedAt` (integer timestamp) metadata. Reject unknown properties and malformed metadata. A filled honeypot returns a generic rejection, never success.
7. Normalize approved field whitespace consistently, validate all fields, and prohibit control characters in the email header value. Preserve message line breaks as plain text. Return `400` for invalid input, `413` for size excess, `415` for unsupported content type/encoding, `429` for exhausted limits, and `503` for unavailable dependencies. Next.js supplies `405` for unsupported methods. Include safe, typed field errors where appropriate and Retry-After for rate limits.
8. Send a fixed plain-text email from and to `contact@wyeast.studio`, with a fixed subject such as "Website inquiry" and only the validated visitor email in `reply_to`. No HTML, arbitrary headers, cc/bcc, attachments, autoresponders, or URL fetches.
9. Return `200` with an accepted status only for a valid successful Resend response containing a message identifier. Rejection, ambiguous timeout, malformed responses, and network failures are not success. Log only predefined non-sensitive categories, never exception objects, request bodies, tokens, addresses, or raw provider responses.

### Shared rate limiting and trusted hosting

- Use the Upstash REST command interface with a single bounded Redis Lua script following the standard atomic counter-and-expiry pattern. Increment client and global counters together and return counts plus reset times; do not use non-atomic GET/SET logic or a non-atomic pipeline.
- Use **UTC-aligned fixed windows**: five attempts per client per 15-minute window and 50 attempts per global hourly window. Limits reset at window boundaries, so adjacent windows can permit a boundary burst; these are not claimed to be rolling-window caps. Test the exact approved caps, concurrent access, and boundary behavior.
- Counter keys contain a feature/environment namespace, window identifier, and, for client keys, only the keyed address digest. Set absolute expiry at each window end. Store counters only, with rate-limit analytics disabled and no inquiry fields or raw addresses.
- Use one shared Redis database/primary for this feature, not independent per-instance or eventually consistent per-region quotas. Any Redis HTTP error, command error, malformed result, or timeout returns unavailable; no memory cache, timeout allowance, or fallback success.
- On the intended Vercel deployment, accept only the platform-overwritten `x-vercel-forwarded-for` address while the server environment identifies Vercel. Require one valid IP, not a caller-controlled address list; ignore other address headers. Confirm the documented overwrite behavior in the actual deployment before enabling collection.
- For local development, ignore all forwarded-address headers and use a single constant local client identity only when explicitly running in development on an allowed loopback origin. Production-like local browser validation uses mocked provider traffic and a separately controlled test harness, not a production bypass flag. Unsupported hosting returns unavailable until an approved trusted-address adapter exists.
- Origin checks, honeypots, and network-address quotas reduce abuse but cannot eliminate distributed spam or denial of service. The global cap limits email volume and can temporarily prevent legitimate inquiries; expose a truthful email alternative, not a claim that the service is abuse-proof.

### Retry safety and form behavior

- Create a random per-instance submission UUID and timestamp only when attempting a valid send. Keep both in component memory for retries of unchanged normalized values; editing values starts a new intentional submission. Do not persist inquiry contents in storage or URLs.
- Derive the provider idempotency key on the server from the UUID, timestamp, and canonical normalized email payload using HMAC. The key contains no field values. Identical retries use the same Resend key; changed contents cannot reuse the same provider key.
- Resend retains idempotency keys for 24 hours. Restrict retries to 23 hours from the validated submission timestamp, reject timestamps more than five minutes in the future, and require a fresh deliberate submission after expiry with a warning that the earlier message may have been accepted. Do not claim exactly-once delivery beyond the provider window.
- Use a synchronous in-flight guard as well as a disabled pending button. Abort excessively long browser requests without implying server cancellation; retain values and the same retry identity after an ambiguous failure. Do not automatically retry sends.
- Keep the five approved fields, single-column layout, unique IDs, inline errors, and focus management. The honeypot has no label exposed to assistive technology, is excluded from tab order, and does not add another visible field.
- Maintain the current safe native behavior: fields do not have successful native form names, and the send button is non-submitting until hydration. Handle hydrated click and submit through the container; never allow a native GET with inquiry values.
- Provide accessible pending and result announcements. Success copy: "Your inquiry was accepted by our email provider. This does not confirm inbox delivery." Keep values on failure and provide an explicit route to an intentional new inquiry after acceptance.
- Include a no-JavaScript explanation and a `mailto:contact@wyeast.studio` alternative without prefilled personal data. When delivery is disabled or misconfigured, retain truthful preview/unavailable behavior and do not claim the send service is operational.

### Privacy, secrets, and enablement

- Publish an inline privacy notice shared by every form instance before collection. It must identify inquiry-response processing, the five fields, Resend email processing, Upstash's short-lived pseudonymous abuse-prevention counters, and mailbox retention. No application inquiry database or marketing subscription is introduced.
- **Owner decisions (2026-12-28):** retain inquiry messages for one month and direct privacy/deletion requests to `kelly.gibbens@wyeast.studio`. These are the owner's operational commitments, not application-enforced mailbox deletion. The application stores no inquiry database. A separate privacy route is not required by this plan; the full approved notice must be readable at every form.
- **Exact notice approved with tasks (2026-12-28):** "We use your name, email, optional company and website, and message to respond to your inquiry. Resend processes the email sent to our studio. Upstash processes short-lived, pseudonymous rate-limit records to help prevent abuse; we do not store your inquiry in an application database. We keep inquiry messages in our mailbox for one month. Provider records are subject to their own retention policies. For privacy questions or deletion requests, email kelly.gibbens@wyeast.studio." Link provider names to their privacy policies and make the privacy email a mailto link without prefilled personal data.
- Add documented empty placeholders for `RESEND_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CONTACT_FORM_SECRET`, `CONTACT_ALLOWED_ORIGINS`, and `CONTACT_FORM_ENABLED`. Fixed sender/recipient are server constants, not client-controlled configuration. Separate local/test and deployed rate-limit namespaces.
- The enable switch defaults off and must be explicitly true; configuration parsing must reject partial or malformed settings. Render only a public availability boolean, never secrets. Reading configuration must not throw during unrelated builds or log values.
- Broaden `.gitignore` to cover `.env` and `.env.*` while preserving example-file tracking; document local `.env.local` and deployment secret configuration. Inspect tracked secret-file names without printing values. Do not open existing local secret files as part of this work.
- Document least-privilege Resend sending access, secure secret generation/rotation, Upstash credential handling, provider quotas/cost monitoring, DNS sender verification without replacing existing mailbox MX records, and explicit enable/disable steps. Actual account, DNS, and deployment changes remain separately authorized.

### Files and verification

Expected changes: the shared form and container, one new client-container module, shared validation and tests, a server-only contact module and focused tests, `src/app/api/contact/route.ts` and handler tests, existing Contact browser tests, `.gitignore`, `env.example`, setup instructions in the root README, and directly related specs. Preserve unrelated components, content, and historical task logs.

- Use Vitest with mocked outbound fetches to exercise Resend/Redis success, failures, timeouts, malformed results, size limits, method/content/origin checks, spoofed headers, HMAC key stability without exposing values, and retry identity. For Redis atomicity, use the real script against a disposable local Redis instance if available or an explicitly authorized isolated test database; mocks alone do not prove concurrency correctness.
- Extend existing component tests for enabled/disabled forms, pending duplicate prevention, exact request shape, accessible field errors/statuses, preserved values on failure, independent instances, honeypot behavior, and safe SSR/native submission.
- Extend existing Playwright coverage with browser-intercepted endpoint responses for UI states and no-JavaScript/pre-hydration checks. Test actual endpoint guard paths separately in controlled request tests. Do not add a production-accessible mock or bypass switch, and never invoke live email from automated suites.
- Run targeted checks while working, then the applicable full constitution gates once the connected feature is ready. Test exact limits and response shapes, not only helper presence. Build without real mail credentials, and verify server secrets are not reachable from client code using synthetic test values rather than printing local/deployment secrets.
- Record unrun or blocked gates honestly; do not mark tasks complete on mock-only evidence for real provider/DNS/hosting verification. Existing deferred preview work and final UX sign-off remain open.

### References checked for this proposal

- Bundled Next.js forms guide and Route Handlers guide in `node_modules/next/dist/docs/`.
- [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email) and [24-hour idempotency behavior](https://resend.com/docs/dashboard/emails/idempotency-keys).
- [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi), including the distinction between atomic scripts and non-atomic pipelines.
- [Vercel request headers](https://vercel.com/docs/headers/request-headers), including platform address-header handling.

## Previously approved preview plan

## Contact page and form revision (approved 2026-12-02)

This plan revision supersedes conflicting field and layout decisions below.

- Remove Project type from the shared form, its container, and its validation value type. Stack the remaining five fields in one column at every viewport, preserving their labels, hints, validation, independent instance state, and development-only behavior.
- When a renderable contact section is the first section of a page, use its editor-managed heading as the page `h1` and omit the separate page header. Keep subsequent contact section headings as `h2`, preserve Visual Editing, and retain the existing fallback header for pages without a renderable first contact section.
- Keep the Contact fixture's single contact section and use a heading that encourages visitors to fill out the form to get started. The section remains editable; do not overwrite existing Sanity content without separate authorization. A local fixture change alone does not update the connected dataset.
- Add focused requirement-tagged tests for field order and absence of Project type, responsive single-column layout, the first-section heading and fallback behavior, and the Contact fixture. Continue protecting against transmission and preserving existing validation.
- Use existing dependencies and design tokens. Run the applicable checks; the existing 009 validation exception applies to T3–T5 only and does not by itself defer checks for new tasks. Previously deferred checks remain release gates.

## Home CTA revision (approved 2026-12-01)

Use the Figma-informed 005 plan's patterned CTA banner rather than a form for Home's first contact-oriented section. Retain the final Home form and all other approved form locations. Adjust Home-specific tests and any references expecting two Home forms, while preserving general multiple-instance safeguards. The change to published Home content requires separate dataset-write authorization as described in the proposed 005 tasks.

The owner approved this plan on 2026-11-28. The task list requires separate approval before implementation. The site remains in development; release-server setup and deployed integration checks belong to 011.

## Approach

Use existing site tokens and patterns to build the Contact page and reusable form. The owner has selected and approved the form fields, required/optional status, validation rules, and truthful unavailable copy below. The previous generated images have been superseded; do not infer form details from them.

**Owner-approved field decisions (revised 2026-11-28):**

- Fields: Name, Email, Company, Website, Project type (free text), Message. Do not include Budget range.
- Required: Name, Email, Message.
- Validation: Name 2–80 characters; valid email; Company 1–120 characters; absolute Website URL; Message 20–2000 characters.
- Preview status: "Development preview — this form cannot send or store your inquiry."
- The previously generated light/dark images are superseded and are not visual implementation references. Use the existing site's approved design tokens and section patterns; keep the Contact layout mobile-first, with an introductory heading and copy above the form on mobile and alongside it on wider screens. Do not infer fields or copy from the superseded images.

Use the reusable contact section on `/contact` and the identified Home and Services overview contact sections. Use the same form in the service-detail contact section without converting the structured service document into a page-builder page. The revised 008 plan removes the About Contact section without adding a replacement. Keep unrelated CTA banners unchanged. The hero, header, and footer remain navigation links, with accurate non-booking wording and working destinations.

The form is a development-only preview: validation runs in the browser, but there is no submission endpoint, delivery, persistence, tracking of entered values, or simulated success. The rendered page clearly explains that inquiries cannot be sent. Design the no-JavaScript and pre-hydration behavior so entered values cannot be sent by a native browser submission; test both explicitly. No scheduling embed is included.

## Documentation prerequisites

The approved 005 Home spec, plan, and tasks still require a real booking section, and the 006 spec expects 010's audit-request page. Before implementation, propose targeted revisions to the affected 005 and 006 documents, preserving historical task logs, and obtain the relevant spec, plan, and task approvals in order. Update directly dependent CTA and test expectations as part of the approved 009 integration, not by silently overriding earlier requirements. The owner has removed 010 from the current roadmap, not removed the existing Accessibility service detail.

## Architecture and content

| Area | Planned approach |
| --- | --- |
| Design | Create and owner-approve a 009 visual reference for the Contact page and reusable form in context, including multiple forms on Home, both themes, and small screens. No Figma dependency. |
| Sanity | Add a focused `contactSection` block via the existing `defineBlock` and `pageSections` patterns, with editor-managed heading, optional introduction, anchor, and surface. The shared form fields and preview status are application behavior, not arbitrary editor-defined submission logic. Add validation and register the schema. |
| Queries and types | Extend `SECTIONS_PROJECTION` in `src/sanity/queries.ts`, regenerate schema/TypeGen output, and use generated section types in the existing renderer and renderability guard. Preserve Visual Editing attributes. |
| Form | Use a small client-side container for per-instance state and validation and a typed presentational form component; keep pages and content loading on the server. Provide unique field, hint, and error IDs per instance and announce validation errors. The exact inputs and rules follow the approved design decision, not assumptions. |
| Contact page | Use the existing `page` route and metadata system; add a uniquely slugged fixture with the reusable contact section and owner-reviewed provisional copy. Preserve the existing site shell. |
| Home and Services | Keep the identified contact-oriented sections on the reusable block while preserving unrelated sections and general-purpose banners. Preserve a working Home anchor or update all dependent links consistently; avoid duplicate anchors. Keep wording truthful about the preview. |
| About | Remove its Contact section under the revised 008 plan; preserve shared navigation and Contact sections on other pages. |
| Service details | Replace the existing contact CTA presentation with the same reusable form and service-specific heading, without duplicating form logic or changing unrelated structured service fields. Keep content ownership and existing preview behavior explicit in the implementation. |
| Navigation | Update the seeded header CTA and any affected links/labels so they do not promise booking or a functional inquiry. Keep header/footer navigation as links. |

Use the bundled Next.js [Server and Client Components guide](../../node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md) for the narrow client boundary and [forms guide](../../node_modules/next/dist/docs/01-app/02-guides/forms.md) for future server-side form handling. Server Actions are **not** used for this preview. Sanity's [array type documentation](https://www.sanity.io/docs/studio/array-type) describes registering reusable array members.

## Constitution check

| Principle | Approach |
| --- | --- |
| §2 Brand and design | Owner-approved 009 reference, existing tokens, mobile-first layouts, and both themes. |
| §§3–4 Architecture and content | Server pages and typed Sanity sections; client code only for form interactivity. Presentational UI receives props and callbacks; the container owns validation. |
| §5 Accessibility | Label and describe controls, associate and announce errors, test keyboard/focus and accessible names, and complete manual reviews in 011. |
| §6 Performance | Test Contact and affected indexable templates against all four 100-category Lighthouse gates and LCP/CLS budgets on mobile and desktop. |
| §7 SEO | Reuse existing metadata and published-only discovery; do not invent facts or add unsupported structured data. |
| §8 Security and privacy | No personal data is submitted or stored. Before any future real collection, require an approved server-validated, spam-protected delivery design and privacy notice. No new origins or secrets. |
| §9 Quality gates | Requirement-tagged tests, axe in both themes, Lighthouse, lint, typecheck, and build are required; UX and owner sign-off remain in 011 before release-server setup. |

## Safe content setup

- Inspect the intended Contact ID and slug in the target dataset using the raw perspective, including published documents, drafts, and release versions. Stop on collisions; `--missing` checks IDs, not slugs.
- Add reproducible fixtures, without using full-document replacement. Existing Home, Services, About, service documents, and navigation may contain editor changes: inspect first, obtain explicit owner authorization for each target write, and use revision-guarded, field-scoped updates preserving unrelated values, section keys, order, drafts, and versions. Stop and ask on conflicts.
- Validate the result locally against the authorized dataset. Use only separately authorized isolated test documents for lifecycle mutation and cleanup. The `production` dataset name does not authorize writes or mean the site has launched.

## Dependencies and configuration

No new runtime package, delivery provider, environment variable, external origin, or CSP change is planned. Any such addition requires a revised plan and owner approval. The owner-approved fields and copy do not imply approval of form delivery. No replacement bespoke image reference is planned; use the existing approved site design system and the layout guidance above.

## Testing strategy

- **Unit/component:** schema and renderability, TypeGen-backed form props, client validation, accessible labels/errors, independent form instances, and truthful unavailable behavior (`CONTACT-R2`–`R4`). Verify no unrelated CTA or service content changes.
- **Playwright:** `/contact`, metadata, discovery, preview mapping, links, each identified contact section including all service details, and multiple forms on Home (`CONTACT-R1`, `R2`, `R5`, `R6`). Check validation and unavailable feedback, intercept network activity to verify no entered values leave the browser, and test with JavaScript disabled and before hydration (`CONTACT-R3`, `R4`).
- **Accessibility:** axe in light and dark themes on affected pages and manual keyboard, screen-reader, 400% zoom, 320 px reflow, and reduced-motion review in 011 (`CONTACT-R4`, `R7`).
- **Performance:** mobile and desktop Lighthouse on Contact and affected indexable templates with all four category scores at 100, LCP ≤ 2.5 s, and CLS ≤ 0.1 (`CONTACT-R7`). INP is verified from field data when sufficient release traffic exists.
- **Content and refresh:** fixture uniqueness, safe reruns, draft isolation, and isolated publication refresh; verify the actual deployment and webhook separately during release setup before launch (`CONTACT-R5`, `R6`).
- **Completion:** lint, typecheck, relevant Vitest and Playwright, axe, Lighthouse, and build per constitution §9; owner design approval precedes implementation and owner UX/final-copy approval remains in 011.

## Risks and open decisions

- The prior generated visuals are superseded. Follow only the owner-approved field inventory, the written layout direction, and existing site design tokens/patterns.
- A disabled or JavaScript-dependent preview must not accidentally submit via native browser behavior, including before hydration or with JavaScript disabled.
- Multiple forms on Home need independent state and identifiers; no unrelated CTA may be converted merely because it shares a block type.
- The temporary form is not a contact channel. A usable submission service and privacy notice require a separate approved scope before visitors can send data.
- Existing 005 and 006 specifications require approved reconciliation before code or CMS updates.
