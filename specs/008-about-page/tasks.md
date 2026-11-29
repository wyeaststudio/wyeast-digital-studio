# 008 — About page: Tasks

**Status:** Approved (About hero revision, 2026-11-29) · **Plan:** [plan.md](./plan.md)

The owner approved the original spec, plan, and tasks, the discovery-refresh revision, and the development/release clarification on 2026-11-28. On 2026-11-29, the owner approved this revision to use the Services overview's gradient and pattern for the About hero. Work on one task at a time; mark it complete only after its applicable Definition of Done passes. A dataset write also requires explicit owner authorization.

## Phase A — Owner input and writing

- [x] **T1 — Gather the studio story and write the About copy** · _Covers:_ ABOUT-R2, ABOUT-R3, ABOUT-R7, ABOUT-R8 · _Prerequisites:_ tasks approved and owner participation · _Verify:_ ask the owner who and what Wy'east Digital Studio is, its origin, audience, approach, and which details and claims may be published. Establish desired topics, exclusions, links, and any imagery and its permitted use. Draft provisional, plain-language page and SEO copy based only on confirmed facts, including a truthful `/#booking` CTA; share it with the owner and record any unresolved facts without guessing. Final copy and imagery approval remain in 011. If the owner requests imagery or a layout outside the approved plan, stop for spec and plan revision before proceeding. **Done:** gathered owner input and drafted the provisional copy below; no imagery is planned for now.

### Provisional About copy

**Page title:** About

**Meet Kelly**

Wy'east Digital Studio is a solo boutique web design and development studio founded by Kelly Gibbens. As founder, designer, and developer, Kelly creates custom, modern websites with accessibility and performance in mind.

**Why Wy'east**

After more than 10 years in enterprise development, Kelly started Wy'east to bring that experience to people who need a website. Based in the Portland metro area, the studio welcomes clients with different needs and considers projects on a case-by-case basis.

**A thoughtful foundation**

Wy'east offers custom design with a focus on fast, accessible, modern websites. The studio also works with search engine optimization (SEO), answer engine optimization (AEO), and generative engine optimization (GEO) to help make information easier to find and understand.

Wy'east aims for Lighthouse scores of 95 or higher as a project target, not a guarantee. Results can vary by project.

**Take the next step**

Booking details are coming soon. Visit the Home page for the latest information.

**CTA:** Booking details coming soon → `/#booking`

**SEO title:** About Wy'east Digital Studio

**SEO description:** Meet Kelly Gibbens, founder of Wy'east Digital Studio, a Portland-area boutique studio creating custom, accessible, modern websites.

**Owner-confirmed content notes:** No images for now. The 95+ Lighthouse figure is a target, not a guaranteed or verified past result. No additional exclusions or links were specified. Final copy approval remains in 011; the studio site's own Lighthouse gate remains 100 in all four categories.

## Phase B — Page and automated gates

- [x] **T2 — Add the About fixture and validate the page** · _Covers:_ ABOUT-R1–R8 · _Prerequisites:_ T1; approval of revised tasks; an isolated or otherwise explicitly authorized test dataset containing the fixture · _Verify:_ add the page-builder fixture with the T1 copy, page header, existing rich-text sections, and CTA; document safe seeding in `README.md`. Investigate and correct the shared discovery-refresh blocker within the revised plan's boundary. Add focused requirement-tagged Vitest and Playwright coverage for the route, content, navigation, heading hierarchy, CTA, metadata, discovery, preview and publication behavior, and preservation of existing content. Verify draft-only, published, noindex, re-indexed, and unpublished states and signed revalidation with isolated, owner-authorized test documents; verify unrelated published discovery entries remain. Never unpublish live editor content. Run axe in both themes and add `/about` to both Lighthouse CI configurations with all four indexable-page 100 gates and the LCP and CLS budgets. Run lint, typecheck, relevant Vitest and Playwright tests, mobile and desktop Lighthouse, and build. Report any unmet gate or unavailable test environment as a blocker.

  **Progress (2026-11-28):** Created the owner-authorized public `test-about-008` dataset and seeded repository fixtures after a raw-perspective collision check. Added the About fixture, browser and unit tests, and mobile/desktop Lighthouse coverage. Lint, typecheck, 390 Vitest tests, 20 About Playwright tests including axe in both themes, build, and both Lighthouse runs passed; the demo's approved noindex warnings remain. Noindex and missing-document discovery were checked with controlled unit fixtures, and the webhook and preview mapping were tested, but end-to-end publication/unpublication refresh and draft-only content isolation have not yet been verified. T2 remains open.

  **Blocker (2026-11-28):** An isolated lifecycle test confirmed About draft content is visible in preview but not publicly, and a noindex test page is excluded from discovery. After publication or re-indexing, Sanity's published query confirmed the test document was indexable, but page metadata and discovery did not consistently refresh after signed invalidation; both crawler files also lost the existing About entry. The test server logged `Failed to load routable documents from Sanity: Connection closed`. A signed webhook without a document state change left discovery intact, so the root cause remains unconfirmed. The temporary test documents were removed with revision guards; the published About document was not changed. The owner approved the revised plan and tasks; T2 remains open pending a fix and validation.

  **Resolution and validation (2026-11-28):** Published-only, tagged discovery reads now propagate failures instead of caching an empty result; crawler routes render at request time, and the signed webhook also invalidates valid registered document paths. The isolated lifecycle test passed draft preview and public isolation, publication, noindex, re-indexing, unpublication, and preservation of the existing About discovery entry. Revision-guarded cleanup was verified with a raw-perspective query; no production content was changed. The owner authorized removal of three byte-identical duplicate generated `.next/types` files; typecheck now passes. Lint, typecheck, 391 Vitest tests, the build, 124 relevant Playwright tests (four existing browser-specific skips), and mobile and desktop Lighthouse gates passed. Axe passed in both themes; the demo's approved noindex Lighthouse warnings remain. Final manual UX and content approval remain in 011.

## Phase C — Authorized development content

- [x] **T3 — Publish the development About content safely** · _Covers:_ ABOUT-R1, ABOUT-R4, ABOUT-R5, ABOUT-R8 · _Prerequisites:_ T1–T2 and explicit owner authorization for the target dataset write · _Verify:_ inspect the intended ID and slug across published, draft, and release-version documents using the raw perspective. Stop and ask on any collision or unsafe update. For a missing page, use the existing `--missing` workflow; for an existing page, use only a separately authorized revision-guarded, field-scoped patch that preserves existing content and versions. Verify the resulting page, metadata, and discovery outputs locally and verify publish refresh in an authorized isolated lifecycle test; do not overwrite or replace editor content. Run applicable Definition of Done checks against the resulting content. Release-server setup and deployed webhook verification are separate release steps in 011.

  **Done (2026-11-28):** The owner authorized creating the missing About page in `production`. Raw-perspective checks found no conflicting ID, slug, draft, or release version; only the About fixture was created with `--missing`. A subsequent query confirmed the published document and its expected sections, with no matching draft or release version. An isolated local production build against that dataset passed lint, typecheck, 391 Vitest tests, 124 relevant Playwright tests (four existing browser-specific skips), axe in both themes, and mobile and desktop Lighthouse gates; the demo's approved noindex warnings remain. The local browser tests verified the page, metadata, and discovery entries. T2 separately verified the publication lifecycle in the isolated test dataset. The actual deployment and its webhook remain unverified and must be checked during release setup.

## Phase D — Development UX and content review

- [x] **T4 — Apply the Services gradient hero to About** · _Covers:_ ABOUT-R1, ABOUT-R6, ABOUT-R7 · _Prerequisites:_ T1–T3 and approval of this revised spec, plan, and tasks · _Verify:_ convert the first About fixture section to the existing `gradientHeroSection`, preserving its stable key and copy by retaining “Meet Kelly” as an authored h3 Portable Text block that renders as h2 in the hero body. Keep all following sections unchanged. Verify the shared renderer supplies the Services gradient and pattern, the About fixture still has one h1 and valid heading order, and the hero remains legible and non-obstructive in both themes. Add or update requirement-tagged fixture and isolated browser coverage. Do not write to Sanity as part of this task. **Done:** fixture, rendering, tests, and applicable constitution §9 checks pass.

  **Done (2026-11-29):** Updated the About fixture to use the existing gradient hero and preserved “Meet Kelly” and its introductory copy in the Portable Text body. Lint, typecheck, 431 Vitest tests, build, and 32 isolated Playwright/axe cases across Chromium, Firefox, WebKit, and mobile Chromium at 375, 768, 1280, and 1920 px in both themes passed. No Sanity content was changed; the published page still requires T5's separately authorized update.
- [x] **T5 — Update the published About hero safely** · _Covers:_ ABOUT-R1, ABOUT-R5, ABOUT-R8 · _Prerequisites:_ T4 and separate explicit owner authorization for the published dataset write · _Verify:_ inspect the raw published, draft, and release-version About documents and stop on conflicts. Use a fresh-revision-guarded, field-scoped patch to change only the first section's type and Portable Text body, preserving its key, SEO, all subsequent content, drafts, and release versions. Verify `/about`, Visual Editing, and publish refresh in the authorized environment. **Done:** the published page renders the gradient hero with all existing approved About copy and section order intact.

  **Done (2026-11-29):** With explicit authorization, raw-perspective inspection found only the published `about` document and no conflicting slug, draft, or release version. A fresh-revision-guarded patch converted the `meet-kelly` section to `gradientHeroSection`, retained its key and all remaining section keys/order, and moved “Meet Kelly” into the rich-text body with the existing introduction intact. Verified the published perspective and signed local revalidation (`page`, `page:about`); the refreshed production build served the gradient hero, Visual Editing metadata, and discovery entries. About route tests and axe passed in both themes; mobile and desktop Lighthouse budgets passed, with only the expected demo noindex warnings. The deployed webhook remains a separate 011 check.
- [ ] **T6 — Complete About UX and content review in 011** · _Covers:_ ABOUT-R1–R8 · _Prerequisites:_ T1–T5 and 011 development review · _Verify:_ before release-server setup, capture 375, 768, 1280, and 1920 px screenshots in both themes and compare them with Home, Services, and the spec checklist. Check keyboard, screen reader, visible focus, reduced motion, 400% zoom, 320 px reflow, authenticated Presentation/click-to-edit, and publish refresh in a suitable development environment. Re-run applicable automated checks against final content, record findings in `review/findings.md`, fix blockers, and obtain owner approval of final copy, any imagery, and UX before marking the feature Done. Verify the actual deployed webhook and discovery outputs separately during 011 release setup before launch.

## UX review

- [ ] Record findings in 011.
- [ ] Fix blocking findings.
- [ ] Obtain owner sign-off.
