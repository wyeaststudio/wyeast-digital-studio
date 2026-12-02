# 009 — Contact page: Spec

**Status:** Approved — Contact page and form revision (2026-12-02) · **Owner:** Wy'east Digital Studio · **Design:** Existing site design system; original generated 009 reference images superseded

## Contact page and form revision (approved 2026-12-02)

This revision supersedes conflicting field and Contact-page layout guidance below; the remaining requirements, including the development-only preview and existing validation rules, continue to apply.

- The Contact page has one section, with a heading encouraging visitors to fill out the form to get started.
- The shared form uses one field per row, stacked vertically, everywhere it appears.
- The fields are Name (required), Email (required), Company (optional), Website (optional), and Message (required). Remove Project type from every instance.
- Retain the existing validation rules for the remaining fields and the truthful preview status. No actual submission or storage is enabled.

Acceptance criteria: `/contact` renders exactly one visible section with the heading and shared form, including exactly one `h1`; every form instance displays the five fields in the stated order, each on its own row at mobile and desktop widths; required and optional status and validation remain correct; Project type is absent.

## Home CTA revision (approved 2026-12-01)

Revise CONTACT-R2 so the Home contact form is required only in the final section after the FAQ, not in the earlier "Have a project in mind?" CTA. That earlier section is a banner linking to `/contact`, as proposed in the 005 spec. The Contact page, Services overview, and service-detail form requirements remain unchanged; About still has no Contact section. Multiple instances must still have independent state and accessible, unique identifiers wherever they occur.

This revision supersedes the multiple-Home-form expectation elsewhere in this spec. All preview, validation, privacy, accessibility, and content-preservation requirements continue to apply.

## Summary

Design and develop a Contact page at `/contact` and a reusable contact form presented in the site's contact sections. This is development work, not a released inquiry service: the form supports design and client-side validation only and does not send, store, or deliver submissions. There is no Google booking embed or scheduling functionality. The owner will determine the traditional form's fields during development before their implementation.

On 2026-11-29, the owner requested removing the Contact section from About; the other identified contact sections remain in scope.

The site remains in development until the owner is ready for release. Final design, copy, optimization, and UX review precede release-server setup. A real submission service requires separately approved scope before it can be offered to visitors.

## Existing site context

- The header and footer already link to `/contact`; the header CTA currently says "Book Appointment".
- Home has a booking placeholder after the FAQ, plus a contact-oriented CTA banner and a hero CTA. Services and About have contact-oriented CTA banners; each service detail has a contact CTA. These currently lead to `/#booking`.
- The existing page builder renders Home and root-level pages from Sanity sections. Service details use a separate structured renderer. Existing CTA banners are general-purpose blocks, so a change must not turn unrelated banners into contact forms.
- Earlier approved Home specifications require a booking experience, and Services references the now-removed 010 feature. Reconcile those contracts through their approval gates before implementing 009; historical approval does not authorize contradicting them.

## Users and scenarios

- **Prospective client:** finds the Contact page or a contact section and understands that sending an inquiry is not available yet.
- **Content editor:** arranges and previews the Contact page and relevant reusable sections without losing existing content.
- **Keyboard or screen-reader user:** reads the form's labels, instructions, validation feedback, and unavailable status without relying on a mouse.
- **Owner:** reviews the visual design and chooses the fields and required/optional status before implementation.

## Requirements (EARS)

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| CONTACT-R1 | THE SYSTEM SHALL provide a Contact page at `/contact`, composed using the Sanity page builder and shared site shell. | - A uniquely slugged `page` document renders at `/contact` with exactly one `h1`.<br>- Header and footer Contact links resolve to it when published.<br>- Editors can arrange and preview its reusable sections. |
| CONTACT-R2 | THE SYSTEM SHALL present the same reusable contact form in every identified contact section. | - The Contact page, Home booking placeholder and contact CTA section, Services overview contact CTA section, and each service-detail contact CTA section include the form. About has no Contact section under the revised 008 spec.<br>- Header, footer, and Home hero navigation remain links rather than embedded forms; their labels and destinations accurately describe available behavior.<br>- Unrelated general-purpose CTA banners are not automatically changed into contact forms.<br>- Multiple forms on a page have independent state and accessible, unique identifiers. |
| CONTACT-R3 | WHILE real submission is unavailable, THE SYSTEM SHALL clearly identify each form as a development-only preview that cannot send an inquiry. | - No entry is transmitted, stored by the application, emailed, or reported as sent; no booking or availability is implied.<br>- Client-side validation feedback may be exercised without presenting a simulated submission as successful.<br>- No entered values are included in analytics or logs. A real contact method or delivery workflow is not implied unless separately approved and implemented. |
| CONTACT-R4 | THE SYSTEM SHALL provide a traditional, accessible form whose fields and requirements are selected with the owner during development. | - A design task records the owner-approved field list, labels, required/optional status, and validation rules before implementation; unapproved fields are not invented.<br>- Fields have associated labels and instructions; invalid input receives specific inline errors and an accessible announcement.<br>- Keyboard operation, visible focus, and appropriate input semantics work for each form instance. |
| CONTACT-R5 | THE SYSTEM SHALL provide Contact-specific metadata and published-content discovery through the existing SEO system. | - The published page has a title, description, canonical URL, Open Graph and Twitter metadata, and appropriate indexing behavior.<br>- Published indexable Contact appears in sitemap and `llms.txt`; missing, unpublished, or noindex content does not.<br>- Structured data and visible copy contain no invented contact details, service claims, or availability. |
| CONTACT-R6 | WHEN an editor previews or publishes Contact content, THE SYSTEM SHALL preserve Visual Editing and publish-refresh behavior. | - Presentation opens `/contact` and supports editing its page-builder sections.<br>- The local or isolated lifecycle verifies public/draft isolation and publish refresh; actual deployed webhook and discovery behavior is checked during release setup before launch.<br>- No existing editor-managed documents or drafts are overwritten by fixture setup. |
| CONTACT-R7 | THE SYSTEM SHALL meet the constitution's accessibility, responsive design, and performance requirements for the Contact page and affected contact sections. | - Use the owner-approved 009 design reference, site tokens, mobile-first layouts, and light and dark themes.<br>- Playwright and axe cover the Contact page and affected routes in both themes; manual keyboard, screen-reader, zoom, reflow, and reduced-motion review is included in 011.<br>- Lighthouse meets all four 100-category gates and the constitution's LCP and CLS budgets on applicable indexable page templates, mobile and desktop. |
| CONTACT-R8 | WHEN real submission is proposed, THE SYSTEM SHALL require separately approved functionality and privacy safeguards before enabling it. | - The future scope specifies server-side validation, spam protection, delivery and failure handling, and a privacy notice before collecting personal data.<br>- No delivery provider, email notification, CAPTCHA, rate-limit service, or new external origin is introduced by this design-only feature. |

## Content model (Sanity)

- Use the existing page-builder `page` document for `/contact`; the plan must specify any justified reusable form-section schema and its editor-managed content.
- Preserve existing editor-managed content, drafts, release versions, section ordering and keys when updating affected pages. Dataset writes require explicit owner authorization and conflict-safe procedures.
- The form's fields, validation, and copy are listed below from the owner's development decisions; do not add fields, contact details, response times, or service promises.

**Owner-approved development-only form (2026-11-28):** Name (required, 2–80 characters), Email (required, valid email), Company (optional, 1–120 characters), Website (optional, absolute URL), Project type (optional free-text), and Message (required, 20–2000 characters). Do not include a Budget range field. Preview status: "Development preview — this form cannot send or store your inquiry."

## Design and verification

- Use the existing site design system, tokens, and mobile-first layout guidance in the approved plan. The previously generated light/dark images are superseded and must not be used as field or content references.
- Test each affected form location and multiple-instance behavior, validation, unavailable messaging, no transmission, navigation, metadata, discovery, preview, and content preservation. Tag tests with requirement IDs.
- Run the constitution's applicable lint, typecheck, unit, Playwright, axe, Lighthouse, and build gates locally or in an authorized test environment. Record failures or unavailable prerequisites rather than treating them as passes.
- In 011, compare screenshots at 375, 768, 1280, and 1920 px in both themes, perform manual accessibility checks, record findings, resolve blockers, and obtain owner UX and final-copy approval before release-server setup.
- Release checks must verify the configured deployment and webhook; local tests alone do not establish deployment behavior.

## Out of scope

- Google Workspace or other scheduling embeds, calendars, and invented availability.
- Actual form delivery, email notifications, server-side submission processing, spam services, and collection or storage of personal data.
- The separate accessibility audit-request feature previously numbered 010; it may be considered in a future roadmap.
- Release infrastructure setup and launch; those remain in 011 after the owner is ready for release.

## Open questions and prerequisites

- [x] During the design task, agree on the exact form fields, which are required, validation rules, and truthful preview/unavailable copy before form implementation. **Revised by owner (2026-11-28):** Name, Email, Company, Website, Project type (free text), and Message. Required: Name, Email, and Message. Name 2–80 characters; Email uses valid-email validation; Company 1–120 characters; Website requires an absolute URL; Message 20–2000 characters. No Budget range field. Status copy: "Development preview — this form cannot send or store your inquiry." The previously generated light/dark images are superseded and are not an approved visual reference for implementation.
- [x] Reconcile the approved 005 Home booking requirements and dependent plan/tasks with the owner's 009 direction, and remove 006's expectation that 010 will provide an audit-request page. Obtain the relevant owner approvals before implementation. **Resolved (2026-11-28):** T1 completed; 005 and 006 spec, plan, and tasks were approved in order.
- [ ] A separately specified and approved real inquiry workflow, including privacy and security, is required before visitors can send inquiries. Its timing and delivery mechanism are not decided by 009.
