# 007 — Process section on Services overview: Tasks

**Status:** Approved · **Plan:** [plan.md](./plan.md) · Revised 2026-11-28.

The owner approved the revised spec, plan, and tasks on 2026-11-28. Work on one task at a time and mark it complete only after its Definition of Done passes. Browser, axe, Lighthouse, visual/manual UX review, final copy approval, and feature sign-off remain deferred to 011.

**Supersession note:** The previous T1 Process-page design and T2 optional-link implementation were completed under the now-superseded scope. No `/process` document or live dataset content was seeded. The owner will remove the obsolete Figma designs. The optional `labelledLink` code changes remain local and are explicitly scheduled for removal below.

## Phase A — Services fixture and existing section

- [x] **T1 — Add the existing process section to the Services fixture** · _Covers:_ PROCESS-R1, PROCESS-R2 · _Prerequisites:_ revised tasks approved · _Verify:_ insert one copy of Home's `processStepsSection` into the Services page fixture after `services-list` and before `services-next-step`. Preserve all other fixture fields, sections, and ordering. **Done:** copied Home's four-stage section between the Services list and CTA; `npm test -- src/sanity/seed/services.test.ts` passed (3 tests).
- [x] **T2 — Remove the obsolete Process-page link extension** · _Covers:_ PROCESS-R3 · _Prerequisites:_ revised tasks approved · _Verify:_ remove the optional `labelledLink` field, projection, rendering, and link-specific tests added for the standalone Process page; regenerate `sanity.types.ts`. Existing process sections without the field continue to render as before. **Done:** removed the extension and link-specific tests; TypeGen, focused tests (4/4), and `npm run typecheck` passed.
- [x] **T3 — Verify Services fixture parity and scope** · _Covers:_ PROCESS-R1–R3 · _Prerequisites:_ T1, T2 · _Verify:_ tests assert the new section's placement, equality of Home/Services process content and ordered stages, unchanged service cards and CTA, and absence of a Process page fixture or navigation link. **Done:** added parity, ordering, CTA, and no-Process-destination assertions; focused tests passed (5/5).

## Phase B — Safe content update and validation

- [x] **T4 — Add the section to the existing Services document safely** · _Covers:_ PROCESS-R1, PROCESS-R4, PROCESS-R6 · _Prerequisites:_ T1–T3 and explicit owner authorization for the live dataset update · _Verify:_ inspect published/draft state and revision first; use a revision-guarded, field-scoped patch that inserts only the process section before `services-next-step`. Preserve editor fields, section keys, order, and drafts. Stop on any conflict; do not use full-document `--replace` or `--missing`. **Done:** no draft existed; inserted the Home-matching section into published `services` with a revision guard and verified placement, content parity, six service cards, and existing CTA.
- [x] **T5 — Verify interim non-UX regressions** · _Covers:_ PROCESS-R1–R6 · _Prerequisites:_ T1–T4 · _Verify:_ run focused seed tests, `npm run typegen`, `npm run lint`, `npm run typecheck`, and `npm run build`. Report failures rather than hiding them. Do not run browser, axe, Lighthouse, visual, or manual UX checks before 011. **Done:** TypeGen, lint, typecheck, all Vitest tests (386/386), and production build passed. UX checks remain deferred to 011.

## Phase C — Deferred launch gates

- [ ] **T6 — Complete final Services UX review** · _Covers:_ PROCESS-R1–R6 · _Prerequisites:_ T1–T5; 011 launch readiness · _Verify in 011:_ review `/services` at 375, 768, 1280, and 1920 px in both themes; verify section order, content parity, keyboard/screen-reader behavior, reduced motion, 400% zoom, 320 px reflow, metadata, Visual Editing, and publish refresh. Run applicable Playwright, axe, and Lighthouse checks, fix blockers, record findings, and obtain owner sign-off before marking the feature Done.

## UX review

- [ ] In 011, record the Services overview findings in `review/findings.md`.
- [ ] Fix blocking findings.
- [ ] Obtain owner sign-off.
