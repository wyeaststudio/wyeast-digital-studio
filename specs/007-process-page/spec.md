# 007 — Process section on Services overview: Spec

**Status:** Approved — Services process surface and pattern revision · **Owner:** Wy'east Digital Studio · **Revised:** 2026-11-29

## Summary

Add the existing four-stage process section from Home to the existing page-builder Services overview at `/services`. This gives prospective clients process context alongside the services they are comparing, without creating a separate Process page, route, navigation item, or SEO document.

This revision supersedes the previously approved standalone Process-page scope. The owner will remove the obsolete Process-page Figma designs; no new Process-specific design is in scope. Reuse the existing Home process section and the Services page's current design patterns.

## Users and scenarios

- **Prospective client:** compares services and sees the same clear, ordered project stages shown on Home.
- **Content editor:** edits the process section as part of the existing Services page in Sanity and uses its current preview and publish workflow.

## Requirements (EARS)

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| PROCESS-R1 | THE SYSTEM SHALL include the existing process section on the Services overview at `/services`. | - The `services` page fixture contains one `processStepsSection` after `services-list` and before `services-next-step`.<br>- The page remains the existing `page` document and retains exactly one `h1`. |
| PROCESS-R2 | THE SYSTEM SHALL present the same clear, ordered process on Home and the Services overview. | - Both sections use the same heading, introduction, four ordered stages, icons, and descriptions.<br>- The stages remain discovery and planning, design and build, testing and refinement, and launch and handover.<br>- Copy avoids unconfirmed prices, timelines, guaranteed outcomes, and support commitments. |
| PROCESS-R3 | THE SYSTEM SHALL keep process information within the existing Services page and not create a standalone Process destination. | - No `page` fixture with slug `process`, `/process` route, Process navigation item, process-specific metadata, or discovery entry is added.<br>- Home's existing process section and the Services navigation remain unchanged. |
| PROCESS-R4 | WHEN an editor previews or publishes the Services page, THE SYSTEM SHALL use its existing Visual Editing and cache invalidation paths. | - The new section is editable as part of the existing Services page.<br>- Published changes refresh through existing cache tags without a redeploy, and draft-only data remains absent from public responses. |
| PROCESS-R5 | THE SYSTEM SHALL render the Services overview, including its process section, responsively and accessibly. | - The section uses the existing ordered-list semantics, logical heading order, keyboard-accessible content, visible focus, and both light and dark themes.<br>- Browser, axe, Lighthouse, and manual checks remain in the 011 UX gate. |
| PROCESS-R6 | THE SYSTEM SHALL retain clearly identified provisional process copy until owner approval for launch. | - The process copy matches Home, remains provisional, and avoids unsupported business claims.<br>- Updating the Services document preserves existing editor content and drafts. |
| PROCESS-R7 | THE SYSTEM SHALL present the Services overview process section on the primary surface with the existing hero's decorative vector pattern. | - The section uses `bg-primary` and the optimized vector pattern used by the Services hero; editors can opt process sections into the pattern.<br>- Its heading, introduction, step cards and connectors remain legible in light and dark themes; the decoration is hidden from assistive technology.<br>- Home's process section, existing editor controls, section content and ordering remain unchanged.<br>- Responsive layout, axe and Lighthouse meet the constitution's requirements. |

## Content model

- Keep the existing `page` document with slug `services` and its ordered `pageSections` array.
- Reuse the existing `processStepsSection` block and the current Home process content in the Services page fixture.
- Add an optional editor-controlled process-section pattern setting; leave it off for existing sections unless explicitly enabled. Do not add a document type, route, metadata model, or navigation entry.

## Non-functional requirements

- Preserve the Services page's existing sections and fields; insert only the process section at the specified position.
- Keep the copy plain-language and provisional.
- The constitution's accessibility, responsive, SEO, and performance requirements apply. Final browser, accessibility, performance, and visual UX checks remain in 011.

## UX review checklist

- [ ] Confirm the Services overview keeps one `h1` and places the process section between the service cards and existing CTA.
- [ ] Confirm Home and Services show the same four ordered process stages.
- [ ] Compare `/services` at 375, 768, 1280, and 1920 px in light and dark themes.
- [ ] Check keyboard access, visible focus, screen-reader announcements, reduced motion, 400% zoom, and 320 px reflow.
- [ ] Verify Services metadata, Visual Editing, and publish refresh remain unchanged.
- [ ] Obtain owner approval of final copy and UX review before launch.

## Out of scope

- A standalone Process page, route, navigation item, process-specific SEO, or Figma design.
- Contact forms, live booking, privacy notice, or spam protection (009).
- Changes to the studio's service commitments, prices, timelines, or support policy.

## Open questions

- No unresolved questions.
