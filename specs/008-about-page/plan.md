# 008 — About page: Plan

**Status:** Approved (About hero revision, 2026-11-29) · **Spec:** [spec.md](./spec.md)

The owner approved the discovery-refresh revision and the subsequent development/release clarification on 2026-11-28. On 2026-11-29, the owner approved revising the About hero to use the same gradient and pattern overlay as the Services overview. This revision reuses the existing page-builder block.

## Approach

Use the existing `page` document and `/{slug}` page-builder route for `/about`. Follow the existing Home and Services design system, tokens, and responsive patterns rather than creating a separate page template or design in Figma. Use the existing `gradientHeroSection` for the first section so the About title and introduction share the Services overview's gradient and decorative pattern. Preserve the existing “Meet Kelly” heading as an authored `h3` Portable Text block, which the hero's `headingLevel={2}` renders as an `h2`, followed by its current introductory copy. Keep the remaining rich-text sections and CTA to the existing `/#booking` placeholder unchanged.

The writing task must gather and confirm the studio's identity, story, audience, approach, and publishable facts before drafting copy. Owner-confirmed information may be used provisionally; final copy and any imagery require approval in 011. Do not invent personal or business details. If the owner wants imagery or a layout that the existing blocks cannot support, stop and obtain approval of the necessary spec and plan changes before implementing them.

No new schema, page template, or component is expected. The shared discovery loaders, caching, or revalidation paths may need a narrowly scoped change to satisfy ABOUT-R4 and ABOUT-R5. Determine the root cause before choosing the fix; do not assume that changing a particular API alone will resolve it. The bundled Next.js [dynamic routes guide](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md) describes the existing `/{slug}` route, and the [revalidateTag reference](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/revalidateTag.md) describes its stale-while-revalidate behavior.

## Constitution check

| Principle | Approach |
| --- | --- |
| §2 Brand and design | Follow the owner-approved Home and Services references, existing tokens, mobile-first layouts, and both themes. |
| §§3–4 Stack and content | Reuse the existing server-rendered page builder, typed queries, editable sections, SEO object, and Visual Editing; add no dependencies or new content model. Any shared cache change must preserve draft isolation. |
| §5 Accessibility | Preserve semantic headings, landmarks, meaningful links, focus, keyboard use, and reduced-motion behavior; test light and dark themes. |
| §6 Performance | Keep content server-rendered and use existing sections. Audit About as an indexable page against all four 100 scores and the LCP and CLS budgets on mobile and desktop. |
| §7 SEO/GEO/AEO | Use existing page metadata and published-content discovery; include only verified, visible claims in any applicable structured data. |
| §8 Security and privacy | Add no form, personal-data collection, third-party origin, or environment variable. Publish personal information only with the owner's explicit confirmation. |
| §9 Quality gates | Follow the full Definition of Done for implementation tasks. Final manual visual review and owner sign-off remain in 011; automated gates are not waived. |

## Content and presentation

- Keep the `page` fixture with its stable ID, unique `about` slug, page-specific SEO, and ordered section array in `sanity/seed/pages.json`.
- Use the existing `gradientHeroSection` for the first section and preserve the current `meet-kelly` key and introductory copy. Move “Meet Kelly” into the hero Portable Text body as an authored `h3` block so the existing renderer outputs an h2. Keep the following `richTextSection` blocks and Contact section in their current order.
- The gradient hero is decorative and requires no image asset; do not add an image or change the shared hero renderer for this page.
- Keep claims and interim copy traceable to owner input. Do not seed invented biographies, testimonials, credentials, or commitments. Request owner approval for final copy and any licensed imagery in 011.
- When 009 provides its approved contact or booking experience, update the CTA destination and wording under that feature's integration work; do not implement booking in 008.

## Sanity, routes, and discovery

| Area | Planned use |
| --- | --- |
| `src/app/(web)/[slug]/page.tsx`, `src/sanity/loaders/pages.ts` | Existing page route, metadata, query, and cache tags; no separate About route. Investigate a narrowly scoped change only if the lifecycle failure requires it. |
| `src/components/sections/page-sections.tsx` | Existing section renderer and title fallback; no new renderer expected. |
| `sanity.config.ts` | Existing generic page Presentation route and document location; verify `/about` resolves and click-to-edit works. |
| `src/app/sitemap.ts`, `src/app/llms.txt/route.ts`, `src/sanity/loaders/seo.ts`, `src/sanity/fetch.ts`, `src/app/api/revalidate/route.ts` | Investigate and, if necessary, correct shared discovery or cache invalidation so published, unpublished, and noindex changes propagate without a redeploy. Keep crawler outputs published-only and do not cache fetch failures as successful empty results. |
| `sanity/seed/pages.json`, `README.md` | Add the reproducible About fixture and document safe setup and provisional content. |

The existing route emits FAQ structured data only when applicable. Do not add a Person node or other new structured data unless it is supported by verified visible content and separately approved if it changes the plan.

## Proposed discovery-refresh amendment

- **Evidence:** In the isolated test dataset, an actual published page became indexable in Sanity and its page rendered, but the page's indexing metadata and both crawler files did not consistently refresh after signed webhook invalidation. In one run, the page became indexable while sitemap and `llms.txt` still excluded it. In later runs, the newly published page rendered with noindex metadata and both crawler files excluded it; existing About entries also disappeared. The test server logged `Failed to load routable documents from Sanity: Connection closed`. A signed webhook without a document state change did not reproduce the missing entries. This establishes a lifecycle failure, not its root cause.
- **Investigation:** Trace the interaction between the page loader, `sanityFetch`/`sanityFetchPublished`, the SEO discovery loader, route prerendering, and tag invalidation under Next.js 16's documented stale-while-revalidate semantics. Distinguish application behavior from test timing or environment failures; use the existing bundled Next.js guides and applicable Sanity documentation before changing APIs.
- **Fix boundary:** If confirmed as an application defect, make the smallest shared loader, cache, or invalidation change needed to restore eventual page metadata and crawler updates. Preserve existing Home, Services, preview, noindex, and published-only behavior. Do not turn a failed Sanity fetch into a cached successful empty discovery list. No broader SEO redesign is included.
- **Lifecycle validation:** Using only owner-authorized, isolated test documents, exercise a draft-only page, publication, noindex transition, re-indexing, and unpublication with signed webhook invalidation. Verify status, metadata, sitemap, `llms.txt`, public/draft isolation, and continued presence of unrelated published pages. Respect stale-while-revalidate by polling for the final state, but treat persistent failure as a blocker.
- **Test safety:** The lifecycle script may create only the approved temporary IDs in `test-about-008`, must stop on ID or slug collisions, and must use revision guards before deleting test documents. Run it only with explicit owner authorization for the test writes and cleanup. It must not alter the published About document or any production dataset.

## Safe content rollout

- Before importing, inspect the target dataset's published, draft, and release-version documents using the raw perspective for both the intended document ID and the `about` slug. `--missing` checks IDs, not slugs or drafts.
- If any existing document or version conflicts, stop and ask the owner; do not create a duplicate route or overwrite content. Never use full-document `--replace`.
- Updating the existing published About document to use the gradient hero requires separate explicit owner authorization. After authorization, use a revision-guarded, field-scoped patch that changes only the first section's type and body, preserving the section key, all subsequent sections, SEO, drafts, and release versions; stop if the heading or copy cannot be preserved exactly.
- Use the existing `--missing` seed workflow only when collision checks pass and the owner explicitly authorizes the target dataset write. For an existing About document, require a separately authorized revision-guarded, field-scoped patch, preserving unrelated fields, section keys, order, drafts, and release versions; stop if that cannot be done safely.
- Verify the resulting published page and relevant discovery outputs without treating a failed or skipped write as success.
- During development, verify the resulting dataset content through a local build and exercise publish refresh in an owner-authorized isolated lifecycle test. Do not require release servers to complete this development work. After the owner is ready for release and the release environment is configured, verify its actual webhook, page, and discovery outputs before launch; local lifecycle evidence does not substitute for that integration check.

## Dependencies and environment

No new package, environment variable, external origin, or CSP change is planned.

## Testing strategy

All new tests reference the relevant `ABOUT-R` IDs.

- **Vitest:** test fixture structure, its unique slug and intended section order, supported content and CTA, and preservation of existing fixtures. Test discovery and preview mapping as needed to cover About-specific behavior without duplicating existing generic tests.
- **Playwright:** on a dataset containing the About fixture, verify the route, header/footer links, gradient hero and decorative pattern, section content and order, one `h1`, heading hierarchy, working interim CTA, metadata, canonical URL, indexability, sitemap and `llms.txt` inclusion, and noindex/unpublished exclusion. Exercise state changes in an isolated test dataset or controlled fixtures, not by unpublishing live editor content. Check public responses do not expose draft-only editing data.
- **Publication lifecycle:** use the isolated Playwright-backed `scripts/test-about-publication.ts` test to reproduce and verify the actual state changes and signed webhook refresh. Cover both a newly published route and preservation of existing discovery entries, and add focused regression tests for the root cause once identified. The script requires the separately authorized temporary-document cleanup described above.
- **Accessibility:** run axe against `/about` in both light and dark themes; check keyboard and focus behavior. Authenticated Presentation and manual screen-reader, zoom, reflow, and reduced-motion checks are included in the 011 UX review.
- **Lighthouse:** add `/about` with the full indexable-page assertions to both existing Lighthouse CI configs; run mobile and desktop audits, including LCP ≤ 2.5 s and CLS ≤ 0.1. INP is a field metric to verify when sufficient production data is available.
- **Completion:** run `npm run lint`, `npm run typecheck`, relevant Vitest and Playwright tests, both Lighthouse configurations, and `npm run build` in accordance with constitution §9. Tests and live preview checks must report missing dataset access or content as blockers, not as passes.
- **011 development review:** compare screenshots at 375, 768, 1280, and 1920 px in both themes against Home, Services, and the spec checklist; record findings, resolve blockers, and obtain owner sign-off before release-server setup. After setup, verify deployed publish refresh and discovery before launch.

## Risks and alternatives

- The story is not yet known. The writing task depends on owner input and must not manufacture facts or infer them from provisional pages.
- Existing dataset content may use a different ID for the same slug or have a draft or release version. Inspect before writing and stop on conflicts.
- A new hero or custom biography block may look attractive but would introduce an unapproved image or new architecture; use existing blocks unless the owner approves a revised plan.
- SEO and performance audits depend on a published indexable About document and a suitably configured test environment. Keep these as explicit verification prerequisites rather than silently skipping them.
- Shared discovery and invalidation are used by other pages, so an incorrectly scoped fix could affect existing routes or expose drafts. Exercise the existing SEO and draft-mode regressions as well as the new lifecycle test.
