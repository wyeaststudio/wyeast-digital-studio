# 007 — Process section on Services overview: Plan

**Status:** Approved — Services process surface and pattern revision · **Spec:** [spec.md](./spec.md) · Revised 2026-11-29.

## Services process surface and pattern revision (PROCESS-R7, PB-R10, PB-R17)

Add an optional, default-off pattern setting to `processStepsSection`, expose it in the shared section projection and regenerate Sanity TypeGen types. Render the existing optimized hero vector as an aria-hidden, non-interactive decorative layer only when the editor enables the setting on a primary-surface process section. Other process sections, including Home and the demo, retain their existing appearance. Preserve all existing surface choices and editor controls.

Set the Services process fixture to `primary` with the pattern enabled; retain its content, order, cards and semantic list. Keep the card foregrounds and make connectors use the section surface's matching foreground. Verify primary heading and connector contrast over both extremes of the pattern in light and dark themes; use an existing token-based tint if needed for the constitution's contrast requirements. Preserve section and text editing metadata.

For the existing Services document, require separate explicit authorization before any dataset write. Inspect raw published, draft and release versions; stop for ambiguity or conflicting unpublished changes. Patch only the matching published process section's surface and pattern setting with a fresh revision guard; compare the full document afterward to verify preservation. Do not write to Home or other documents.

Test opt-in, default-off and other-surface behavior, the Services fixture and actual route, editor-selected surfaces, contrast, responsive layout and axe in both themes. Run the applicable constitution §9 gates, including mobile and desktop Lighthouse. Resolve the missing original hero source SVG and finish the open 006 T15 task before implementing this task.

## Approach

Reuse the existing `processStepsSection` already shown on Home in the existing `/services` page-builder document. Add the same heading, introduction, four stages, icons, and descriptions to the Services overview after `services-list` and before `services-next-step`. Preserve Home's existing process section and the rest of the Services page.

Do not create a `/process` page, navigation link, page-specific SEO, Figma design, new content type, or route. The surface and pattern revision above adds only its specified optional schema field. The `labelledLink` schema/query/rendering change from the superseded Process-page plan is not needed and should be removed as part of this revision.

Before any live Sanity mutation, inspect the published and draft `services` document and its revision. The existing document was created for 006, so `--missing` will not apply. If the owner separately authorizes a live update, use a revision-guarded, field-scoped patch that inserts only the section and preserves all editor-managed content. Stop and ask if the section already exists, the content conflicts, or a safe patch cannot be made.

## Constitution check

| Principle | How this plan complies |
| --- | --- |
| §2 Brand and design | Reuse the Home process section and the existing Services page patterns, tokens, and responsive layout. No new Figma design is needed. |
| §3 Technology and components | Reuse the installed page builder, Sanity v6, TypeScript, and existing dependencies; no Next.js route/API change is planned. |
| §3.1 Presentational components | Reuse the existing presentational `ProcessStepsSection`; keep data in the Services page fixture/document. |
| §4 Content model | Keep the existing Services `page` document, SEO fields, and ordered section array; add no schema or content type. |
| §5 Accessibility | Reuse the semantic ordered list, heading structure, keyboard behavior, and focus styling already implemented by the process section. |
| §6 Performance | Add only one existing server-rendered page section; use the existing Sanity cache and page-builder paths. |
| §7 SEO/GEO/AEO | Keep `/services` metadata and discovery unchanged; do not add a Process route or metadata record. |
| §8 Security and privacy | No forms, new origins, or personal data collection. |
| §9 Definition of Done | Run focused fixture tests, lint, typecheck, and build after task approval. Defer browser/UX checks and owner sign-off to 011. |

## Schema and queries

- Reuse the existing `processStepsSection` schema, query projection, component, and `page` document.
- Remove the obsolete `labelledLink` field/projection/rendering/tests from the preceding Process-page implementation and regenerate Sanity TypeGen types.
- Add no route-specific query or SEO changes.

## Routes, components, and content

| File or area | Purpose |
| --- | --- |
| `sanity/seed/pages.json` | Insert a copy of Home's process section into the existing Services page fixture before its CTA. |
| `src/sanity/seed/services.test.ts` | Assert section order and Home/Services process content parity while preserving current service cards and CTA. |
| `src/sanity/schemas/objects/process-steps-section.ts`, `src/sanity/queries.ts`, generated types | Remove only the obsolete optional link extension from the prior scope. |
| Existing `services` Sanity document | After explicit authorization, add only the section using a revision-guarded patch that preserves editor content. |

Keep the Services CTA and all other Services sections unchanged.

## Original section-insertion rollout

- The Services document already exists in the configured dataset. Read its published and draft state, revision, sections, and target insertion point before writing.
- After explicit owner authorization, apply a revision-guarded patch that inserts only the new section immediately before `services-next-step`. Preserve all existing fields, section keys, order, and draft content; do not use full-document `--replace` or `--missing` for this existing document.
- Stop and ask if a process section already exists, the target section differs from the fixture, a draft would be overwritten, or the document changed since inspection.
- Keep the copy provisional until 011.

## Dependencies and environment

No new package, environment variable, external origin, or CSP change is planned. 009 owns the eventual booking experience; 011 owns final launch and UX gates.

## Testing strategy

Tests reference `PROCESS-R1`–`PROCESS-R6`.

- **Vitest:** verify the Services fixture contains the process section in the correct position, its content matches Home's process section, all four steps remain ordered, and the existing service cards and CTA are unchanged.
- **Interim checks:** run the focused seed test, lint, typecheck, and build. Regenerate Sanity types after removing the obsolete optional link field.
- **011 browser and UX gate:** include `/services` with the added process section in Playwright, axe in both themes, Lighthouse, keyboard/screen-reader/zoom/reflow checks, visual comparison, and owner sign-off.

## Risks and alternatives

- A second copy of the process data in the Services page fixture can drift from Home; a focused parity test keeps both copies aligned.
- The existing Services document contains editor-managed content; use a revision-guarded insertion and stop on conflicts.
- A standalone Process page and its navigation/SEO/seed work are explicitly rejected by the revised owner direction.
