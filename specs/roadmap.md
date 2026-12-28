# Roadmap

**Status:** Approved

Features are built in this order. Each one goes through the spec → plan → tasks → implement → UX review flow described in [README.md](./README.md).

**Development and release direction (owner, 2026-11-28):** All work remains development until the owner is ready for release. Design revisions, copy updates, optimization, and UX checks come before release-server setup. Validate features locally or in authorized test environments during development; verify deployment-specific behavior after release infrastructure is set up and before launch. A dataset named `production` is not evidence that the site is deployed or released, and existing authorization and content-safety requirements still apply.

**Owner direction for 007–009 (2026-11-28; revised for design governance):** For 007, do not create a standalone Process page or dedicated design; add the existing Home process section to the Services overview. The owner will remove the obsolete Process-page Figma designs. For 008, examine the existing pages as the design reference and gather owner input for the studio's story. For 009, create a page design using the best available visual design agent and the existing site design system. Figma is no longer used; feature design references require owner approval. Provisional copy may be seeded subject to each feature's approval gates. Preserve existing editor content when seeding. This direction does not approve each feature's spec, plan, tasks, operational claims, or final copy. Final UX review and launch approval remain in 011.

**Updated 009–010 direction (owner, 2026-11-28):** Build the Contact page and a reusable form design in all contact sections; do not include a Google booking embed. The form is design and client-side validation only for now, without live delivery. Determine its fields during development. Remove 010 from the current roadmap; it may be reconsidered in a future roadmap. Existing feature specifications that require a booking integration or 010 must be reconciled through their approval gates before 009 implementation.

**009 live inquiry amendment (owner, 2026-12-28):** The owner approved the live inquiry spec, plan, tasks, and exact privacy wording using Resend and Upstash Redis, with `contact@wyeast.studio` as both sender and fixed recipient. The owner selected one-month inquiry retention and a privacy/deletion contact recorded in 009, and directed work to start with T11. Sender and service verification remain enablement gates. This does not authorize service provisioning, dataset writes, DNS changes, release setup, or real test email.

| # | Feature | Depends on | Status |
| --- | --- | --- | --- |
| 001 | **Foundation**: testing toolchain (Vitest, Playwright, axe, Lighthouse CI), fonts, theme toggle, TypeGen, Sanity Visual Editing and draft mode, the `.dark` class wired through `next-themes` | — | In progress |
| 002 | **Site shell**: header and navigation, footer, skip link, the `siteSettings`/`navigation` singletons, and 404 and error pages | 001 | Done (UX review checks deferred by owner, 2026-11-17) |
| 003 | **SEO, GEO, and AEO system**: SEO object, metadata from Sanity, JSON-LD builders, sitemap from content, `llms.txt`, and FAQ block | 001 | Implemented; UX review pending |
| 004 | **Page builder**: section block library (hero, trust bar, feature grid, CTA banner, process steps, FAQ, rich text, testimonials), the `page` type, and the Home page singleton | 002, 003 | Phases A–D implemented; automated gate passed; UX review and owner sign-off pending (authenticated Presentation checks owner-deferred, 2026-11-18) |
| 005 | **Home page**: realistic interim copy on the page builder, final copy/photo approval before release, and the 009 contact-section integration | 004; 009 for contact-section integration | Interim implementation complete; the older booking requirements need approved reconciliation with the updated 009 direction. Final copy/photo approval and UX testing remain in 011 |
| 006 | **Services**: overview and service detail pages | 004 | Provisional Phase D content implemented and seeded; latest non-UX checks pass. Final copy approval and UX testing remain deferred to 011 |
| 007 | **Process section on Services overview** | 004, 006 | Implementation complete; final UX review deferred to 011 |
| 008 | **About page** | 004 | Development content published to the `production` dataset and locally validated; Phase C complete. Final copy and UX review remain in 011; deployed publish refresh is a separate release-environment check |
| 009 | **Contact**: Contact page and reusable contact form; approved live inquiry amendment | 002, 003, 004 | Preview and T11 guarded endpoint implemented; T12 form integration and T13 service verification remain open. Remaining T6 verification and UX review deferred to 011 |
| 011 | **Release readiness**: design revisions, final copy and imagery, optimization, Lighthouse and axe audits, deferred UX reviews, CSP review, analytics and consent; after the owner is ready for release, Vercel production setup and deployed integration checks | all | Not started |
