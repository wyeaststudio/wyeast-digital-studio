# 006 — Services: Plan

**Status:** Approved — service detail layout revision; previous revisions approved · **Spec:** [spec.md](./spec.md)

## Service detail layout revision (SERVICES-R3, SERVICES-R9, SERVICES-R12–R15)

Use the existing uniform service-detail renderer for all six services; leave the Services overview unchanged. Render a primary-token gradient hero with the shared decorative pattern, the service title and summary. Follow it with a service explanation containing the existing introduction, scope and process; a separate gradient-pattern benefits section; the existing FAQ accordion; and the existing development-only contact form. Preserve the current heading hierarchy, editor content, contact behavior and service metadata.

Add a dedicated Portable Text benefits field to the existing `service` schema and project it in `SERVICE_QUERY`; regenerate the schema extract and TypeGen types. Use the existing referenced `faq` documents and FAQ renderer, with validation requiring benefits and at least one FAQ for newly published service content. Continue to omit incomplete draft FAQ entries rather than inventing answers or rendering empty controls. Provisional benefits and distinct service-specific FAQ documents and references belong in local fixtures; keep current service fields and existing fixture content intact. Existing published documents will require the new content before all four requested sections appear.

Use the shared `GradientHeroPattern`, `Section`, `RichText`, and `FaqSection` rather than duplicating their behavior. The gradient and pattern must remain decorative, accessible and readable in both themes. Reuse existing SEO and JSON-LD behavior, and preserve the correspondence between visible FAQs and any FAQ structured data.

No dataset write is authorized by this plan. Separately inspect the actual published, draft and release versions of the six service documents and related FAQ references before proposing any content update; obtain explicit owner authorization before writes. Do not overwrite editor content. Any authorized update must be narrowly scoped and revision-guarded, with conflict checks and verification; stop if preservation cannot be guaranteed.

Test all six fixture documents and the shared renderer for section order, distinct benefits and FAQs, preserved scope/process and contact form, accessible FAQ interaction and incomplete drafts. Verify the affected routes, both themes, responsive layout and axe, and run the applicable constitution §9 lint, typecheck, unit, browser, Lighthouse and build gates. Connected-content verification remains necessary after any separately authorized dataset update. Final copy approval and UX sign-off remain 011 gates.

No new runtime dependencies, third-party origins or environment variables are planned.

## Services form surface revision (SERVICES-R1, SERVICES-R9; CONTACT-R2, CONTACT-R7; PB-R10)

Set only the Services overview's existing `services-next-step` contact section to the `background` surface. Preserve the form's existing `card` surface, content, validation, editor controls and other pages' sections. Update the local fixture. For existing Sanity content, inspect raw published, draft and release versions; require separate explicit authorization before a dataset write. Patch only the matching published section's `surface` field with a fresh revision guard, preserving all other content; stop if the target is ambiguous or has conflicting unpublished changes. Verify the actual Services route, both themes, accessibility and applicable constitution §9 checks.

## Services grid surface revision (SERVICES-R1, SERVICES-R9; PB-R10)

Set the Services overview's existing `services-list` feature grid to the `background` surface, leaving its cards on their existing `card` surface and preserving editor control over other sections. Update the local fixture. For existing Sanity content, inspect the raw published, draft and release versions; require separate explicit authorization before a dataset write. Patch only the matching published section's `surface` field with a revision guard, preserving all other content; stop if the target is ambiguous or has conflicting unpublished changes. Verify both themes, the actual route, accessibility and applicable constitution §9 checks.

## Supplied hero pattern revision (SERVICES-R11)

Use the revised shared gradient hero from 004 with an inline, simplified vector SVG derivative of `public/background-pattern.svg` as its decorative layer and an owner-approved foreground-token tint beneath it for contrast. The original SVG remains unchanged. Preserve the existing Services title, introduction, section order and editing metadata; this presentational change requires no Sanity writes. Verify the actual Services route in light and dark themes at mobile and desktop sizes, including rendering, contrast, axe and mobile/desktop Lighthouse against the unchanged constitution budgets. If the derivative prevents those gates from passing, stop for owner guidance.

## Overview hero revision (SERVICES-R11)

Adopt the reusable `gradientHeroSection` from the approved 004 revision as the first Services overview section. It renders the existing page title and editable Portable Text introduction together on a primary-token gradient with the supplied decorative pattern. Keep other pages, service details, Services copy and section order unchanged.

Update the local Services fixture by converting its first rich-text section to the gradient hero while retaining its key, anchor and Portable Text. For existing Sanity content, inspect the raw published, draft and release-version documents first; require separate explicit authorization for each dataset write. Use a revision-guarded, field-scoped patch, preserving all unrelated fields, section keys, order, drafts and release versions. If the existing section contains a heading or other content the gradient hero cannot represent without loss, stop and ask the owner rather than discard it.

Test rendering, edit mappings and unaffected pages; verify the gradient and decoration's contrast in both themes and responsive layout, including no overflow. Run the applicable constitution §9 checks. Final Services copy, manual UX review and owner sign-off remain 011 gates.

Under the owner-approved constitution §9 exception, T13 may complete after available local checks, with full-page Lighthouse and connected-content verification of the new hero required in T14 before release.

## Approach

Use the existing page-builder `page` document for the `/services` overview and the already-planned `service` route type for nested detail URLs. The 004 plan explicitly deferred nested paths until 006 and the SEO route helpers already cover `service: '/services/'`. Use one uniform service document and detail renderer; do not create six bespoke routes or duplicate the page-builder renderer.

The working detail route is `src/app/(web)/services/[slug]/page.tsx`; `/services` remains a top-level page-builder document served by the existing `[slug]` route. `generateStaticParams` and asynchronous `params` behavior must follow the installed Next.js 16 documentation, not older routing examples. The project enables Cache Components, so dynamic route generation must preserve its non-empty-params build requirement and its existing missing-document/404 behavior.

Docs consulted: [Layouts and Pages](../../node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md), [page.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md), [generateStaticParams](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md), and [Migrating to Cache Components](../../node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md). The original plan did not include Sanity client mutations; the Phase D proposal below makes any dataset seeding subject to separate authorization.

## Phase D — Provisional copy and page designs

The owner requested provisional Services copy and designs. Extend the existing overview and uniform service-detail experience using established page-builder patterns, design tokens, and responsive styles; do not introduce dedicated Figma frames or a separate template for each service. Any placeholder image must be licensed or locally created, decorative or supplied with alt text, and replaceable before launch; imagery is optional.

Replace generic placeholder prose in the overview and six working-inventory fixtures with useful, distinct interim explanations, scope, process, and service-specific metadata. Clearly document that all content and the service inventory remain provisional, without inventing pricing, timelines, availability, rankings, compliance outcomes, or guarantees. Continue to use the approved interim Contact placeholder navigation until 009 supplies the reusable contact experience.

The currently configured dataset was checked and has no published Services overview or service documents. The owner separately authorized creating missing provisional documents. Seed the reviewed fixture documents using `--missing` only, after checking for existing slugs and IDs; do not overwrite existing documents or editor content. Existing Home and navigation changes, if needed, require targeted Studio edits rather than replacing their singleton documents. Confirm published document availability without exposing unrelated content.

Phase D receives focused non-UX validation and the existing implementation checks. All browser/UX testing, axe, Lighthouse, final inventory/copy approval, and owner sign-off remain in 011.

## Confirmed decisions and remaining launch gates

- **Confirmed by owner:** 006 includes the Accessibility service detail; a future live audit-request workflow is outside 006 and 009. Use existing page-builder patterns and design tokens without dedicated Services Figma frames; use a uniform structured detail template with an introduction, scope/deliverables, process, optional service-specific FAQs, and CTA; use structured breadcrumbs without visible breadcrumb UI.
- **Confirmed by existing project decisions:** Services overview is a page-builder page; service detail routes are nested under `/services/`; the route registry maps a `service` document to `/services/`; all public content uses the shared shell and SEO pipeline.
- The six service slugs in the existing navigation fixture remain the working inventory. Final inventory and copy approval remain launch gates.

Final copy approval and all UX testing are deferred to 011 by owner direction; this feature may be implemented with clearly provisional content and remains not Done until the deferred launch gates pass.

## Constitution check

| Principle | How this plan complies |
| --- | --- |
| §2 Brand and mobile-first | Use the existing page-builder patterns and design tokens, with mobile-first section patterns. There are no dedicated Services Figma frames in scope. |
| §3 Technology | Use the installed Next.js 16, Sanity v6, TypeScript, and existing dependencies. Read the relevant bundled docs before implementation. |
| §3.1 Presentational components | Keep detail rendering presentational and derive props from TypeGen query results; data loading and route decisions remain in server-side loaders/routes. |
| §4 Content model | Use the page builder for `/services` and one reusable `service` collection type with the approved uniform structured template. Keep SEO fields, slugs, and editor preview in Sanity. |
| §5 Accessibility | One `h1`, semantic headings/links, keyboard operability, focus visibility, target sizing, reduced motion, and axe checks in both themes. |
| §6 Performance | Server-render service content and structured data, use the existing Sanity cache/tag patterns, and meet the indexable-route Lighthouse and Core Web Vitals gates. |
| §7 SEO/GEO/AEO | Register `service` once in the route registry; generate canonical metadata, sitemap/`llms.txt` records, `Service` JSON-LD, and breadcrumb structured data from published visible content. |
| §8 Security and privacy | No forms or new origins. 009 owns the development-only contact preview; future live delivery requires a separately approved scope and privacy/CSP safeguards. |
| §9 Definition of Done | Run non-UX checks during implementation. Per owner direction, defer all browser/UX tests, axe, Lighthouse, visual/manual review, final copy approval, and owner sign-off to 011. No production code is written before the tasks are Approved. |

## Approved Sanity schema

T1 implements the approved `service` document fields:

- `title` and unique one-segment `slug`;
- short summary for overview cards and metadata;
- introduction, scope/deliverables, process, optional service-specific FAQ references, and CTA;
- the existing `seo` object;

The Services overview remains a `page` with slug `services`. Avoid duplicating `page` fields or creating a second SEO model.

## GROQ queries

- Add a typed query for one published service by slug and a query for published service slugs, following `PAGE_QUERY` and `PAGE_SLUGS_QUERY`.
- Project only the fields required by the uniform detail template.
- Reuse the existing FAQ projection and references when a service has FAQs.
- Add service queries in `src/sanity/queries.ts`; run TypeGen after schema/query changes.

## Routes, metadata, and structured data

- Add `service: '/services/'` to `src/lib/seo/routes.ts`; preserve `page: '/'`, so the `/services` overview resolves as the page slug `services` and `/services/{slug}` resolves as a `service`.
- Add a server route at `src/app/(web)/services/[slug]/page.tsx` with metadata, published content loading, and `notFound()` for unknown slugs.
- Add service slugs to `generateStaticParams`; retain a safe placeholder path only if required for fresh-dataset builds under Cache Components.
- Extend the existing registry-backed metadata, sitemap, `llms.txt`, and OG flows rather than adding parallel systems.
- Add a typed `Service` JSON-LD builder using visible service data and the existing ProfessionalService provider identity. Do not emit unapproved offers, prices, ratings, or reviews.
- Use the existing `BreadcrumbList` builder; do not add visible breadcrumb UI.

## Seed and content updates

- Add non-destructive `service` fixtures for the working inventory and a `/services` overview page fixture.
- Keep interim copy explicitly provisional; remove unsupported guarantees and speculative claims.
- Update Home capability-card links only after each destination exists. Preserve the existing nav labels/slugs unless the owner approves a revised inventory.
- Do not use full-document `--replace` for existing editor content. Any existing-dataset changes must be field-scoped and preserve unrelated editor fields.

## Dependencies

None planned. Any runtime dependency requires a justified plan update and owner approval.

## Environment variables

None planned. 009 owns the development-only Contact configuration. A future live audit-request workflow requires separate approval.

## Testing strategy

Tests reference `SERVICES-R*` IDs.

- **Vitest:** slug validation, route resolution for `/services` and `/services/{slug}`, service loader/error/cache tags, metadata and `Service` JSON-LD, breadcrumbs, and fixtures for the uniform detail renderer.
- **Interim implementation checks:** validate service schema/query types, route and metadata helpers with Vitest, fixture/document shape, and build behavior. Run lint, typecheck, and Vitest. These checks do not substitute for browser or UX acceptance.
- **Browser and functional regression:** defer Playwright checks for route rendering, links, metadata, structured data, Visual Editing/publish refresh, and safe CMS updates until 011 (`SERVICES-R1`–`R10`).
- **Pre-launch accessibility and UX:** defer axe in both themes, keyboard/VoiceOver/reduced-motion/zoom/reflow checks, design-system screenshot review, Lighthouse, and owner UX sign-off until 011, with approved final content (`SERVICES-R3`, `R9`).

## Risks and alternatives considered

- **One-off page for every service:** rejected in the draft plan because it duplicates route and rendering logic; reconsider only if the owner requires materially different layouts.
- **Service pages as root `page` documents:** rejected because 004 explicitly deferred nested routes and the SEO registry already anticipates a `service` type.
- **Accessibility detail versus a future audit request:** 006 owns only the service detail; live request forms, privacy, and spam protection require separate future approval.
- **Service copy and visuals:** use provisional copy and existing design patterns during implementation; final copy approval and all UX testing remain deferred to 011.
