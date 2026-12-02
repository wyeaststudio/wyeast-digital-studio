# 009 — Contact page: Plan

**Status:** Approved — Contact page and form revision (2026-12-02) · **Spec:** [spec.md](./spec.md)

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
