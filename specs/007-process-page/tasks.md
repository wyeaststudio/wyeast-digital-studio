# 007 — Process page: Tasks

**Status:** Approved · **Plan:** [plan.md](./plan.md) · Approved by owner.

Do not begin implementation or CMS mutation until this task list is approved. Work on one task at a time. Record interim implementation and non-UX validation in task logs; do not check off a task until all applicable Definition of Done checks pass. Prerequisites below refer to completed interim work and its passing non-UX checks, not early task checkmarks. Browser, axe, Lighthouse, visual and manual UX checks, final content approval, and feature sign-off are deferred to 011.

## Phase A — Design and reusable link

- [ ] **T1 — Create the provisional Process design** · _Covers:_ PROCESS-R1, PROCESS-R2, PROCESS-R3, PROCESS-R6, PROCESS-R8 · _Prerequisites:_ approved tasks · _Verify:_ use the best available visual design agent and existing Wy'east Figma design system to create mobile and desktop frames in light and dark themes in the existing file. Record frame links in the spec. The design uses existing builder blocks, provides ordered stages and the interim booking CTA, and identifies any optional imagery and its permitted use. Do not perform the deferred UX review; if the design needs an unplanned block or other plan change, stop for owner approval.
- [ ] **T2 — Add the optional process-section link** · _Covers:_ PROCESS-R7 · _Prerequisites:_ T1 interim work · _Verify:_ add an optional `labelledLink` to the reusable section, project it using existing link conventions, regenerate TypeGen types, and render it through existing validated link patterns. Focused component tests cover a valid link, invalid/incomplete links, and unchanged rendering when absent; existing sections and Home order remain intact. Run relevant Vitest tests, lint, typecheck, and build; defer browser and UX checks to T6.

## Phase B — Provisional content and rollout

- [ ] **T3 — Prepare Process and link fixtures** · _Covers:_ PROCESS-R1–R4, PROCESS-R7, PROCESS-R8 · _Prerequisites:_ T1 and T2 interim work · _Verify:_ add the `/process` page fixture using existing sections, four stages and page-specific SEO; add meaningful Home and primary-navigation links to fixtures. The CTA targets `/#booking` without claiming booking is available. Label copy and any imagery as provisional in documentation; avoid unsupported commitments. Preserve Home's seven-section order and unrelated fixture fields. Test fixture shape, stage order, link targets, and appropriate published/indexable discovery behavior.
- [ ] **T4 — Seed and link without overwriting editor content** · _Covers:_ PROCESS-R1, PROCESS-R5, PROCESS-R7, PROCESS-R8 · _Prerequisites:_ T3 interim work · _Verify:_ inspect published and draft ID/slug collisions and existing Home/navigation fields; stop and ask on conflicts. Create only the missing Process document using `--missing`; confirm it is published and its route is available before introducing links. Apply only targeted, conflict-aware Home and navigation edits; preserve unrelated content and drafts, and do not duplicate links on reruns. Document a repeatable fresh-dataset setup that creates Process before exposing either link, plus safe existing-dataset edits. Verify no-overwrite and rerun behavior in an isolated dataset or equivalent non-destructive test; defer browser and authenticated Presentation checks to T6.
- [ ] **T5 — Verify interim non-UX regressions** · _Covers:_ PROCESS-R1–R8 · _Prerequisites:_ T1–T4 interim work · _Verify:_ run focused fixture, section, route and SEO tests, `npm run lint`, `npm run typecheck`, and `npm run build`; investigate and report any failure, including the known recurring generated-type issue. Do not run browser, axe, Lighthouse, visual, or manual UX checks before 011.

## Phase C — Deferred launch gates

- [ ] **T6 — Complete final content and UX review** · _Covers:_ PROCESS-R1–R8 · _Prerequisites:_ T1–T5 interim work; 011 launch readiness · _Verify in 011:_ obtain owner approval of final copy, business claims, imagery and attribution; apply approved changes safely. Run applicable full Definition of Done checks including Playwright, axe in both themes, and Lighthouse 100 in all four categories on mobile and desktop. Verify the spec's route, navigation, Home link, metadata, discovery, noindex/missing cases, authenticated Presentation, publish refresh, keyboard, screen-reader, reduced-motion, 400% zoom and 320 px reflow criteria. Compare screenshots at 375, 768, 1280 and 1920 px in both themes with the Figma frames; record findings under `review/`, fix blockers and obtain owner sign-off before marking the feature Done. Coordinate the CTA update with 009 when its approved booking experience is available.

## UX review

- [ ] In 011, record the AI review agent's Figma comparison and findings in `review/findings.md`.
- [ ] Fix blocking findings.
- [ ] Obtain owner sign-off.
