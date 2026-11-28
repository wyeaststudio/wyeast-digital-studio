# 007 — Process page: Plan

**Status:** Approved · **Spec:** [spec.md](./spec.md) · Approved by owner.

## Approach

Create a provisional, mobile-first Process design in the [existing Wy'east Figma file](https://www.figma.com/design/uLqdLLfDDSL83X11ea41Wt/Wy-east-Digital-Studio), using its design system and the best available visual design agent. Record links to the resulting mobile and desktop, light and dark frames in the spec before implementing against them. Final visual review, copy approval, and owner UX sign-off remain in 011; the design is not a substitute for that review.

Use the existing page builder at `/process`: a `page` document, shared shell, existing section renderer, SEO pipeline, and preview/cache paths. Compose a page-specific introduction, four ordered process stages, and a CTA to the Home booking placeholder from existing blocks. Write useful provisional copy without claiming fixed commercial terms or guaranteed outcomes. Use images only if the design needs them; any asset must be licensed or locally created, with alt text or an explicit decorative designation.

Add a reusable optional link to the existing process-steps block so Home can link contextually to `/process` without changing Home's seven-section order. Add a primary-navigation link through the existing navigation singleton. Both links are introduced only after the published destination is confirmed. No new standalone page template or contact/booking functionality is planned.

Read the relevant installed Next.js documentation and current Sanity documentation before implementation or CMS mutation. The existing dynamic route uses async `params`, `generateStaticParams`, `notFound()`, and the project's Cache Components handling; preserve those behaviors.

## Constitution check

| Principle | How this plan complies |
| --- | --- |
| §2 Brand and design | Design in the existing Figma file, starting at mobile; use existing tokens, light and dark themes, and plain-language copy. |
| §3 Technology and components | Reuse the installed stack and server-rendered page builder; the optional process link remains presentational, with typed query-derived props. |
| §4 Content model | Use the existing `page`, SEO object, section array, navigation singleton, and Visual Editing. Extend the reusable process block rather than creating a one-off Home template. |
| §5 Accessibility | Preserve semantic ordered stages and headings, meaningful links, keyboard access, focus, reduced motion, and the 44 px target goal. Axe and manual checks remain required at 011. |
| §6 Performance | Keep content server-rendered and reuse existing image handling if imagery is needed. Lighthouse and Core Web Vitals targets remain launch gates. |
| §7 SEO/GEO/AEO | Reuse metadata, canonical, sitemap, `llms.txt`, and applicable visible-content structured data; write direct, clear stage descriptions. |
| §8 Security and privacy | No forms, new third-party embeds, or personal data collection. |
| §9 Definition of Done | Run non-UX validation during implementation; browser tests, axe, Lighthouse, manual/visual review and sign-off remain deferred to 011. Tasks requiring these checks remain open until all applicable gates pass. |

## Sanity schema and queries

- Add an optional `labelledLink` to `processStepsSection`; existing documents without it continue to render unchanged. Reuse existing link validation and rendering patterns.
- Project the optional link in the shared section projection in `src/sanity/queries.ts`, matching the existing flattened link shape. Regenerate Sanity TypeGen types and update affected typed fixtures.
- Reuse the existing `page` schema, slug, SEO, and section types. No new document type or route-specific query is planned. If the Figma design needs a new block or changes beyond this optional link, stop and seek approval for a plan change.

## Routes, components, and content

| File or area | Purpose |
| --- | --- |
| `src/app/(web)/[slug]/page.tsx`, page loaders and SEO helpers | Reuse the dynamic route, metadata, discovery, preview and cache behavior; test rather than duplicate it. |
| `src/sanity/schemas/objects/process-steps-section.ts`, `src/sanity/queries.ts`, generated types | Add and project the optional contextual link. |
| `src/components/sections/process-steps-section.tsx` | Render the optional validated, accessible link using existing shared link patterns; retain existing output when absent. |
| `sanity/seed/pages.json` | Add a provisional Process page and the Home process-section link for fresh datasets. |
| `sanity/seed/shell.json` | Add the primary-navigation link for fresh datasets. |
| `README.md` | Document provisional content, safe setup, and targeted edits for existing datasets. |

Use the Home fixture's four stages as a starting point, with page-specific plain-language descriptions. Use the existing CTA pattern and `/#booking` while 009 is unavailable; coordinate the eventual destination update with 009. Reuse FAQs only where relevant and do not duplicate shared FAQ documents.

## Safe content rollout

- Before writing, inspect the configured dataset for published **and draft** documents with the intended ID and `process` slug, and inspect the relevant Home and navigation fields. Treat collisions or existing editor-owned content as conflicts to resolve with the owner, not as permission to overwrite.
- Create only a missing Process document with the existing `--missing` workflow. Verify the published document and route are available before introducing links. For an existing Home or navigation singleton, use targeted edits that preserve unrelated fields, sections, array keys, and editor changes; never replace the whole document. Do not overwrite or publish an existing draft as a side effect. If a safe targeted update cannot be made, stop and ask.
- Fresh-dataset setup must likewise publish the Process page before exposing its navigation and Home links; keep setup repeatable and non-destructive. Confirm no duplicate links are introduced on reruns. If the page is later unpublished, remove its links as part of that change.
- Record copy and any imagery as provisional, with source and attribution where applicable. Final content and asset approval is part of 011.

## Dependencies and environment

No new package, environment variable, external origin, or CSP change is planned. 009 owns the eventual booking experience; 011 owns final launch and UX gates.

## Testing strategy

Tests reference `PROCESS-R1`–`PROCESS-R8` where applicable.

- **Vitest and fixture checks:** validate Process fixture shape, stage order and safe interim CTA; verify the optional process link renders correctly and the link-absent case is unchanged. Check navigation and Home fixture links, relevant schema/query types, and existing page/SEO regressions.
- **Non-UX implementation checks:** lint, typecheck, relevant Vitest tests, and build. Investigate the existing 006 duplicate generated-type issue rather than concealing a failure. Verify safe seed behavior and conflict handling in an isolated dataset or equivalent non-destructive test.
- **011 browser and UX gate:** Playwright covers route, links, headings, metadata, sitemap/`llms.txt`, indexability, draft/published behavior and publish refresh; authenticated Presentation checks cover click-to-edit. Run axe in both themes and Lighthouse 100 for all four categories on mobile and desktop. Complete keyboard, screen-reader, zoom/reflow, reduced-motion and Figma comparison checks at the spec's viewport sizes, then obtain owner sign-off.

## Risks and alternatives

- Adding another Home section would change its approved seven-section order; an optional link on the existing process section keeps the link contextual and the order intact.
- Existing navigation and Home documents may contain editor changes or drafts; a missing-only import cannot update them safely. Use targeted, conflict-aware edits and stop on ambiguity.
- A design that cannot be represented by the existing blocks requires a reviewed plan update rather than an unapproved one-off implementation.
- Page availability and navigation can drift after publishing; verify the destination before adding links and remove links if the page is unpublished.
