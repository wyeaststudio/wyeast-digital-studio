# Roadmap

**Status:** Approved

Features are built in this order. Each one goes through the spec → plan → tasks → implement → UX review flow described in [README.md](./README.md).

**Development and release direction (owner, 2026-11-28):** All work remains development until the owner is ready for release. Design revisions, copy updates, optimization, and UX checks come before release-server setup. Validate features locally or in authorized test environments during development; verify deployment-specific behavior after release infrastructure is set up and before launch. A dataset named `production` is not evidence that the site is deployed or released, and existing authorization and content-safety requirements still apply.

**Owner direction for 007–009 (2026-11-28; revised for design governance):** For 007, do not create a standalone Process page or dedicated design; add the existing Home process section to the Services overview. The owner will remove the obsolete Process-page Figma designs. For 008, examine the existing pages as the design reference and gather owner input for the studio's story. For 009, create a page design using the best available visual design agent and the existing site design system. Figma is no longer used; feature design references require owner approval. Provisional copy may be seeded subject to each feature's approval gates. Preserve existing editor content when seeding. This direction does not approve each feature's spec, plan, tasks, operational claims, or final copy. Final UX review and launch approval remain in 011.

| # | Feature | Depends on | Status |
| --- | --- | --- | --- |
| 001 | **Foundation**: testing toolchain (Vitest, Playwright, axe, Lighthouse CI), fonts, theme toggle, TypeGen, Sanity Visual Editing and draft mode, the `.dark` class wired through `next-themes` | — | In progress |
| 002 | **Site shell**: header and navigation, footer, skip link, the `siteSettings`/`navigation` singletons, and 404 and error pages | 001 | Done (UX review checks deferred by owner, 2026-11-17) |
| 003 | **SEO, GEO, and AEO system**: SEO object, metadata from Sanity, JSON-LD builders, sitemap from content, `llms.txt`, and FAQ block | 001 | Implemented; UX review pending |
| 004 | **Page builder**: section block library (hero, trust bar, feature grid, CTA banner, process steps, FAQ, rich text, testimonials), the `page` type, and the Home page singleton | 002, 003 | Phases A–D implemented; automated gate passed; UX review and owner sign-off pending (authenticated Presentation checks owner-deferred, 2026-11-18) |
| 005 | **Home page**: realistic interim copy on the page builder, final copy/photo approval before launch readiness, and the booking section from 009 (copy-only placeholder until then) | 004; 009 for real booking integration | Interim implementation ready to proceed to 006; real booking remains deferred to 009, and final copy/photo approval plus UX testing remain 011 launch gates (owner, 2026-11-19) |
| 006 | **Services**: overview and service detail pages | 004 | Provisional Phase D content implemented and seeded; latest non-UX checks pass. Final copy approval and UX testing remain deferred to 011 |
| 007 | **Process section on Services overview** | 004, 006 | Implementation complete; final UX review deferred to 011 |
| 008 | **About page** | 004 | Development content published to the `production` dataset and locally validated; Phase C complete. Final copy and UX review remain in 011; deployed publish refresh is a separate release-environment check |
| 009 | **Contact**: inquiry form with email notification, Google Workspace booking embed, spam protection, and privacy notice | 002, 003 | Not started |
| 010 | **Accessibility and audit request**: a page detailing the studio's accessibility service, with a form to request an audit of an existing website (reuses the 009 form infrastructure) | 004, 009 | Not started |
| 011 | **Release readiness**: design revisions, final copy and imagery, optimization, Lighthouse and axe audits, deferred UX reviews, CSP review, analytics and consent; after the owner is ready for release, Vercel production setup and deployed integration checks | all | Not started |
