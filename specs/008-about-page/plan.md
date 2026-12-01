# 008 — About page: Plan

**Status:** Approved (Who We Are background revision, 2026-11-29) · **Spec:** [spec.md](./spec.md)

The owner approved the discovery-refresh revision and the subsequent development/release clarification on 2026-11-28, and approved the earlier About revisions on 2026-11-29. The owner has approved the latest spec to use the standard background for “Who We Are.”

## Approach

Use the existing `page` document and `/{slug}` page-builder route for `/about`. Retain the existing gradient hero, split Mission and Why Wy'east section, and founder content and layout. Set the “Who We Are” rich-text section to the standard background and disable its gradient and pattern; keep the About Contact section absent.

The owner approved the provisional founder write-up in ABOUT-R10. Final copy and any future imagery require approval in 011. Do not invent personal or business details or include a photo field in this revision.

The existing rich-text block already supports the background surface and a separate gradient-pattern opt-in. Change the About fixture and published content rather than modifying the shared renderer or removing the reusable option. No new dependency, schema, or page template is needed. The earlier discovery-refresh investigation remains documented below.

## Constitution check

| Principle | Approach |
| --- | --- |
| §2 Brand and design | Follow the owner-approved Home and Services references, existing tokens, mobile-first layouts, and both themes. |
| §§3–4 Stack and content | Use the existing server-rendered rich-text block and its editor-managed surface and gradient setting. Add no dependencies, schema, or page template. |
| §5 Accessibility | Preserve semantic headings, landmarks, meaningful links, focus, keyboard use, and reduced-motion behavior; test light and dark themes. |
| §6 Performance | Keep content server-rendered and use existing sections. Audit About as an indexable page against all four 100 scores and the LCP and CLS budgets on mobile and desktop. |
| §7 SEO/GEO/AEO | Use existing page metadata and published-content discovery; include only verified, visible claims in any applicable structured data. |
| §8 Security and privacy | Add no form, personal-data collection, third-party origin, or environment variable. Publish personal information only with the owner's explicit confirmation. |
| §9 Quality gates | Follow the full Definition of Done for implementation tasks. Final manual visual review and owner sign-off remain in 011; automated gates are not waived. |

## Content and presentation

- Keep the `page` fixture with its stable ID, unique `about` slug, page-specific SEO, and ordered section array in `sanity/seed/pages.json`.
- Keep the existing `gradientHeroSection` and its `meet-kelly` key and body unchanged.
- Keep the existing `splitTextSection` with its two ordered items and the unchanged Mission and Why Wy'east headings, bodies, and keys.
- Keep the reusable `richTextSection` gradient and pattern option and its existing behavior for other sections.
- Set the founder section's `surface` to `background` and `showGradientPattern` to `false`. Preserve its existing key, heading “Who We Are,” left alignment, h3 “Kelly Gibbens,” visible roles, and exact approved body. Do not add a photo field or asset.
- Remove the About fixture's `about-next-step` Contact block without adding another section; preserve the hero, split content, SEO, shared navigation, Contact page, and other pages.
- The gradient and pattern are decorative and require no image asset; do not add an image or change the shared hero renderer for this page.
- Keep claims and interim copy traceable to owner input. Do not seed invented biographies, testimonials, credentials, or commitments. Request owner approval for final copy and any licensed imagery in 011.

## Sanity, routes, and discovery

| Area | Planned use |
| --- | --- |
| `src/app/(web)/[slug]/page.tsx`, `src/sanity/loaders/pages.ts` | Existing page route, metadata, query, and cache tags; no separate About route. Investigate a narrowly scoped change only if the lifecycle failure requires it. |
| `src/components/sections/rich-text-section.tsx`, `src/components/sections/gradient-hero-pattern.tsx` | Keep the reusable opt-in gradient treatment unchanged; verify the About background surface renders without it. |
| `src/sanity/schemas/objects/rich-text-section.ts`, `src/sanity/queries.ts`, generated schema and types | Keep existing schema and projection unchanged. |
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
- Inserting the Mission section into the existing published About document requires separate explicit owner authorization. Inspect published, draft, release-version, and slug matches again; then use a revision-guarded, field-scoped array insertion before `why-wyeast`, preserving all existing section keys, order, and content. Stop on any conflict or if the insertion could overwrite editor changes.
- Changing the published hero copy and removing the `approach` section requires separate explicit owner authorization. Inspect published, draft, release-version, and slug matches again. Confirm the hero and source section still contain the expected content; stop on conflicts or unexpected edits. Use one fresh-revision-guarded, field-scoped patch to replace only the hero body with the existing services paragraph and remove only the `approach` section. Preserve the hero key, all unrelated fields, remaining sections, drafts, and release versions; verify the result and local publish refresh.
- Combining the published Mission and Why Wy'east sections and adding Our Story requires separate explicit owner authorization. Inspect raw published, draft, release-version, and slug matches; stop on conflicts or unexpected edits. With one fresh-revision-guarded, field-scoped array patch, replace only the two source sections with the new split block and insert Our Story before the next-step section. Copy the existing headings and bodies exactly; preserve the hero, next-step section, unrelated fields, drafts, and release versions. Verify the resulting content and local publish refresh.
- Renaming the published founder section, enabling the gradient and pattern, and removing the About Contact block require separate explicit owner authorization. Inspect raw published, draft, release-version, and slug matches; stop on conflicts or unexpected edits. Use one fresh-revision-guarded patch that changes only the founder heading and opt-in setting and removes only `about-next-step`. Preserve its other fields and all other sections, SEO, drafts, and release versions; verify the result and local publish refresh.
- Changing the published founder background requires separate explicit owner authorization. Inspect raw published, draft, release-version, and slug matches; stop on conflicts or unexpected edits. Use a fresh-revision-guarded patch to change only the founder section's `surface` and `showGradientPattern`; preserve its body, heading, layout, other sections, SEO, drafts, and release versions. Verify the result and local publish refresh.
- Use the existing `--missing` seed workflow only when collision checks pass and the owner explicitly authorizes the target dataset write. For an existing About document, require a separately authorized revision-guarded, field-scoped patch, preserving unrelated fields, section keys, order, drafts, and release versions; stop if that cannot be done safely.
- Verify the resulting published page and relevant discovery outputs without treating a failed or skipped write as success.
- During development, verify the resulting dataset content through a local build and exercise publish refresh in an owner-authorized isolated lifecycle test. Do not require release servers to complete this development work. After the owner is ready for release and the release environment is configured, verify its actual webhook, page, and discovery outputs before launch; local lifecycle evidence does not substitute for that integration check.

## Dependencies and environment

No new package, environment variable, external origin, image asset, or CSP change is planned.

## Testing strategy

All new tests reference the relevant `ABOUT-R` IDs.

- **Vitest:** verify the founder's background surface and disabled pattern in the fixture and renderer, unchanged founder content, and existing reusable gradient behavior.
- **Playwright:** verify mobile stacking and desktop columns, their ordering, the founder background without gradient or pattern, one `h1`, heading hierarchy, readability, no horizontal overflow, Contact removal, and editing metadata in both themes. On a dataset containing the revised About content, also verify the route, navigation, metadata, discovery, preview, and publication behavior without unpublishing live content. Check public responses do not expose draft-only editing data.
- **Publication lifecycle:** use the isolated Playwright-backed `scripts/test-about-publication.ts` test to reproduce and verify the actual state changes and signed webhook refresh. Cover both a newly published route and preservation of existing discovery entries, and add focused regression tests for the root cause once identified. The script requires the separately authorized temporary-document cleanup described above.
- **Accessibility:** run axe against `/about` in both light and dark themes; check keyboard and focus behavior. Authenticated Presentation and manual screen-reader, zoom, reflow, and reduced-motion checks are included in the 011 UX review.
- **Lighthouse:** add `/about` with the full indexable-page assertions to both existing Lighthouse CI configs; run mobile and desktop audits, including LCP ≤ 2.5 s and CLS ≤ 0.1. INP is a field metric to verify when sufficient production data is available.
- **Completion:** run `npm run lint`, `npm run typecheck`, relevant Vitest and Playwright tests, both Lighthouse configurations, and `npm run build` in accordance with constitution §9. Tests and live preview checks must report missing dataset access or content as blockers, not as passes.
- **011 development review:** compare screenshots at 375, 768, 1280, and 1920 px in both themes against Home, Services, and the spec checklist; record findings, resolve blockers, and obtain owner sign-off before release-server setup. After setup, verify deployed publish refresh and discovery before launch.

## Risks and alternatives

- The story is not yet known. The writing task depends on owner input and must not manufacture facts or infer them from provisional pages.
- Existing dataset content may use a different ID for the same slug or have a draft or release version. Inspect before writing and stop on conflicts.
- The opt-in rich-text treatment affects a shared page-builder block; verify that existing sections retain their current appearance and editing metadata. The founder section has no photo in this revision.
- SEO and performance audits depend on a published indexable About document and a suitably configured test environment. Keep these as explicit verification prerequisites rather than silently skipping them.
- Shared discovery and invalidation are used by other pages, so an incorrectly scoped fix could affect existing routes or expose drafts. Exercise the existing SEO and draft-mode regressions as well as the new lifecycle test.
