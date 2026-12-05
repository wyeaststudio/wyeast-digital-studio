# 005 — Home page: Tasks

**Status:** Approved — 009 reconciliation (2026-11-28) · **Plan:**
[plan.md](./plan.md)

## Subtle black hero overlay task (approved 2026-12-01)

- [ ] **T14 — Set the Home hero overlay to 50%** · **Approved (2026-12-05)** ·
      _Covers:_ HOME-R3, HOME-R9, HOME-R10 · _Prerequisites:_ approved 50% spec
      and plan, plus task approval · _Verify:_ update the Home-only black token
      in both themes and the existing actual-color browser assertion. Preserve
      the shared overlay, other heroes, text, image, crop, layout, and CMS
      content. Verify responsive rendering, text/control contrast, and mountain
      visibility at 375, 768, 1280, and 1920 px in both themes, public/draft
      rendering, and applicable Definition of Done gates. Final owner
      crop/treatment and release gates remain in T6–T8 / 011.
  - **Progress (2026-12-05):** Set the Home-only token to 50% black in both
    themes. Verified actual overlay color and visually inspected the four
    viewport widths in both themes; mountain detail remains visible. Lint,
    typecheck, 445 Vitest tests, build, Home public/draft browser tests,
    light/dark Home axe checks, and mobile/desktop Lighthouse passed. Home
    scored 100 in all four required Lighthouse categories, with representative
    LCP approximately 1.21 s / 0.33 s and CLS 0. The full browser run passed 875
    tests (27 skipped), but 18 Firefox Contact accessibility tests crashed
    during axe on Home and other routes; all 18 also crashed in a single-worker
    rerun. T14 remains unchecked pending the full Definition of Done gate. No
    CMS writes.

- [x] **T13 — Set the Home hero overlay to 35%** · **Approved (2026-12-01)** ·
      _Covers:_ HOME-R3, HOME-R9, HOME-R10 · _Prerequisites:_ approved 35% spec
      and plan, plus task approval · _Verify:_ add the dedicated Home-only 35%
      black token and use it in the hero; preserve the shared overlay token,
      other heroes, outlined white text, crops, layout, and CMS content. Update
      existing renderer/browser assertions and verify actual black color/35%
      alpha at all four widths in both themes, public/draft rendering, contrast,
      mountain clarity, and applicable Definition of Done gates. Final owner
      crop/treatment and release gates remain in T6–T8 / 011.
  - **Task log (2026-12-01):** Added the dedicated 35% black token in both
    themes, preserving shared overlays and all other hero settings. Verified
    actual color/alpha and visually inspected all eight viewport/theme captures;
    mountain detail remains clear. Lint, typecheck, 443 Vitest tests, and build
    pass. The full browser run passed 776 tests (27 skipped), exposing one
    responsive-image test race where `currentSrc` briefly becomes empty during
    resizing. Updated that assertion to retry until a valid matching source is
    selected; all 100 Home/draft browser tests then passed across four projects,
    including light/dark axe and control/outline contrast. Mobile/desktop
    Lighthouse pass with Home at 100 in all four required categories,
    representative LCP approximately 1.21 s / 0.33 s, and CLS 0; only the demo's
    expected noindex SEO warnings remain. No CMS writes. Final owner
    crop/treatment and deferred release gates remain open.

- [x] **T12 — Improve Home hero readability with a subtle black overlay** ·
      _Covers:_ HOME-R3, HOME-R9, HOME-R10 · _Prerequisites:_ approved
      subtle-overlay spec, plan, and task · _Verify:_ add the existing 30% black
      overlay token only to Home image heroes; preserve text outlines,
      responsive images, layout, crops, other heroes, and Sanity content. Update
      focused requirement-tagged tests for actual overlay color/alpha and
      unchanged non-Home behavior. Verify responsive image loading, public/draft
      rendering, text/control contrast, and visual readability with clear
      mountain detail at 375, 768, 1280, and 1920 px in both themes. Run
      applicable Definition of Done gates. Stop for owner direction if
      readability remains unsuitable; do not silently increase opacity. No
      dataset write is planned.
  - **Task log (2026-12-01):** Added the existing 30% black overlay token to
    Home image heroes only, retaining outlined white text and other heroes'
    original treatment. Inspected all eight viewport/theme screenshots: text
    remains readable and mountain detail is clear. `PORT=3210 npm run check`
    passes: lint, typecheck, 443 Vitest tests, build, 777 Playwright tests (27
    skipped), light/dark axe, and mobile/desktop Lighthouse. Browser checks
    cover actual black overlay color/alpha, outline and control contrast,
    responsive image sources, and public/draft rendering across all four browser
    projects. Home scored 100 in all four required Lighthouse categories;
    representative LCP was approximately 1.22 s mobile and 0.33 s desktop, with
    CLS 0. Only the demo's expected noindex SEO warnings remain. No Sanity
    content changed. Final owner crop/treatment approval and deferred UX/release
    gates remain in T6–T8 / 011.

## Hero-only task (approved 2026-12-01)

- [x] **T11 — Add the licensed Home hero photo** · _Covers:_ HOME-R3, HOME-R9,
      HOME-R10, HOME-R11 · _Prerequisites:_ approval of the hero-only spec,
      plan, and task, plus separate authorization for the target Sanity dataset
      and image upload · _Verify:_ inspect the Home document, drafts, release
      versions, current hero image, and matching assets; stop on conflicts. Use
      the existing optimized Sanity/Next.js image pipeline and a provisional
      centered crop; apply only the image and owner-provided descriptive alt
      text through a revision-guarded update. Preserve all unrelated content,
      sections, and documents. Check public and draft rendering, responsive
      image sources and loading, light/dark contrast, mobile/desktop crop, and
      applicable Definition of Done gates. Final crop, image treatment, copy
      approval, and release review remain in T6–T8. Do not mark this task
      complete until its applicable checks pass.
  - **Progress (2026-12-01):** Owner authorized the image upload and targeted
    Home update in project `qvmh6mvs`, dataset `production`. The
    revision-guarded update preserved all unrelated Home document content. Local
    public rendering loads the photo with descriptive alt text, eager
    high-priority loading, and different mobile and desktop Sanity crops.
    Initial mobile-light and desktop-dark visual checks show the photo is very
    faint beneath the existing 90–95% scrim; owner direction on image treatment
    is needed. Draft rendering, remaining visual and contrast checks, and
    Definition of Done gates remain pending.
  - **Task revision (approved 2026-12-01):** With the approved Home hero
    treatment spec and plan, select the 85% overlay only for Home image heroes,
    preserve the existing treatment elsewhere, and add focused
    requirement-tagged regression tests. Verify the actual public and draft
    image, responsive crops and loading, visual appearance, worst-case and
    rendered contrast in both themes, and all applicable Definition of Done
    checks. No further Sanity write is planned.
  - **Progress (2026-12-01):** The owner subsequently directed that the image
    have no color overlay. The 85% implementation is superseded and must not be
    considered final; the full check was stopped during Lighthouse. Lint,
    typecheck, 443 Vitest tests, build, and 777 Playwright tests had passed
    before it was stopped. A revised treatment and its approval gates are
    required before continuing.
  - **Task revision (approved 2026-12-01):** Replace the Home-only overlay with
    the approved unfiltered image and outlined white text treatment. Preserve
    other heroes and the existing image pipeline. Add focused regression tests
    and verify public/draft rendering, responsive crops, cross-browser outline
    and control contrast in both themes, visual presentation, and all applicable
    Definition of Done gates. No dataset write is planned.
  - **Task log (2026-12-01):** Implemented the unfiltered Home-only image
    treatment and white text with a dark outline; other image heroes retain
    their original overlay. Public and draft image rendering, responsive
    loading, outline contrast, and light/dark axe checks pass across Chromium,
    Firefox, WebKit, and mobile Chromium. Reviewed the provisional crop at
    mobile and desktop sizes in both themes. `npm run check` passes: lint,
    typecheck, 443 Vitest tests, build, 777 Playwright tests (27 skipped), and
    mobile/desktop Lighthouse. Home scored 100 in all four required categories;
    median LCP was approximately 1.21 s mobile and 0.33 s desktop, with CLS 0.
    The demo's expected noindex SEO warnings remain. Final crop and visual
    treatment approval, authenticated Presentation, deployed publish-refresh
    checks, and release review remain deferred to T6–T8 / 011.

## Home CTA tasks (approved 2026-12-01)

- [x] **T9 — Restore the Home CTA banner** · _Covers:_ HOME-R1, HOME-R4,
      HOME-R7, CONTACT-R2 · _Prerequisites:_ approval of the constitution
      amendment, revised specs, Figma-informed plan, and tasks in order ·
      _Verify:_ add an opt-in primary-surface hero pattern to the reusable CTA
      block, including schema, projection, and TypeGen; preserve the appearance
      of non-opted-in banners. Replace only the first Home contact section in
      the fixture with the patterned CTA banner linking to `/contact`; preserve
      the final form, `booking` anchor, section key, and order. Update
      requirement-tagged fixture, component, and browser tests to verify the
      banner link and exactly one Home form. Verify the approved design in both
      themes and applicable responsive sizes, and run the applicable Definition
      of Done checks. Do not mark complete when required checks have not passed.
  - **Task log (2026-12-01):** Implemented the opt-in pattern and fixture.
    TypeGen, lint, typecheck, build, 442 Vitest tests, 60 connected Home browser
    tests across four projects, and light/dark axe checks pass. Responsive
    checks cover 375, 768, 1280, and 1920 px in both themes. Mobile and desktop
    Lighthouse pass; the intentional noindex demo has the constitution-approved
    SEO warnings. Owner confirmed the primary surface is green in light mode and
    gold in dark mode.
- [x] **T10 — Apply the Home CTA content change** · _Covers:_ HOME-R1, HOME-R4,
      HOME-R9, HOME-R11, CONTACT-R2 · _Prerequisites:_ T9 implementation and
      local checks, plus separate explicit owner authorization for the target
      dataset write · _Verify:_ inspect the Home document, drafts, and release
      versions; stop on conflicts. Apply a revision-guarded, field-scoped change
      to the intended section, preserving unrelated editor content, keys, and
      order. Verify published and preview behavior and the banner link without
      altering other documents. **Owner-approved ordering revision
      (2026-12-01):** T10 may proceed before T9 is checked off because T9's
      connected-page checks depend on the content change.
  - **Task log (2026-12-01):** Owner authorized the targeted update to project
    `qvmh6mvs`, dataset `production`. Raw inspection found the published Home
    document and no Home drafts or release versions. After an initial permission
    failure, the revision-guarded update succeeded with the CLI user token;
    comparison confirmed all other document content was preserved. A signed
    local cache invalidation refreshed Home; connected browser tests and
    draft-mode banner/editing-metadata tests pass across four projects.
    Authenticated Presentation and deployed publish-refresh checks remain
    separately deferred to 011.

This task list is owner-approved. Tasks are ordered; start each only when its
listed prerequisites are met, and check it off only after its verification
passes. The owner approved a copy-only booking placeholder before 009 is
complete, interim Home placeholders, and deferral of all UX testing and final
copy/photo approval until before launch readiness. Interim implementation is
sufficient to proceed to 006; 005 is not launch-ready or marked Done until the
deferred 009 and 011 work is complete.

## Phase A — Prerequisites and draft content

- [x] **T1 — Add copy-only booking placeholder** · _Covers:_ HOME-R1, HOME-R4,
      HOME-R7 · _Verify:_ append an existing `richTextSection` after the FAQ
      with `anchor: "booking"`, heading "Booking is coming soon", and copy:
      "We're preparing our scheduling details. Please check back soon for
      booking information." Point the hero and CTA-banner links to `/#booking`
      and label them "Booking details coming soon". Do not add a form,
      email/contact control, scheduler, availability, or new schema/component.
      Update the seed fixture and align existing E2E selectors with the changed
      CTA label/href; real 009 integration replaces this section later. Validate
      the JSON structure and typecheck; defer browser/UX verification to T8.
      **Task log (2026-11-19):** appended the existing rich-text block with the
      `booking` anchor and placeholder copy, updated Home CTA labels/targets,
      and aligned affected E2E selectors. Seed structure/targets validation and
      `npm run typecheck` pass. Browser/UX tests remain deferred to 011 per
      owner direction.
- [x] **T2 — Replace Home seed copy with approved interim placeholders** ·
      _Covers:_ HOME-R1, HOME-R2, HOME-R5, HOME-R6, HOME-R11 · _Verify:_ update
      the checked-in Home fixture using the interim inventory in
      [plan.md](./plan.md); remove unsupported guarantees; retain six capability
      cards and four process steps. Update only the intended Home sections and
      referenced FAQ records. Placeholders may be used in previews and staging
      until pre-launch review; do not represent them as final approved business
      claims or launch the site with them. Check that the demo retains its
      shared FAQ references and that setup remains non-destructive. **Task log
      (2026-11-19):** replaced exaggerated Home copy and FAQ answers with the
      approved interim inventory; retained the six FAQ IDs shared with the demo,
      removed future capability links, and preserved the copy-only booking block
      and gradient. With owner consent, patched only the published Home fields
      and six referenced FAQ records in the configured production dataset using
      revision-guarded atomic mutations; preserved the existing hero image and
      unrelated content. No drafts were present, and the published content
      matches the approved fixtures.
- [ ] **T3 — Replace placeholder with the approved 009 Contact section
      (deferred)** · _Covers:_ HOME-R1, HOME-R4, HOME-R7 · _Blocked by:_
      completion of 009 · _Verify:_ use 009's approved reusable contact section
      after the FAQ, retaining only the owner-approved anchor and working
      Contact navigation. Remove the copy-only placeholder. Do not add a mock
      calendar, live submission, separate Home form implementation, or new
      provider. Extend schema/query/TypeGen only if required by 009's agreed
      integration. This does not block proceeding to 006.
- [x] **T4 — Align Home metadata and capability links** · _Covers:_ HOME-R5,
      HOME-R8, HOME-R11 · _Verify:_ use the existing Home title source
      (`siteSettings.homeTitle`) and Home description/social-image settings
      through the existing SEO flow with interim values. Change only
      Home-specific fields; do not rewrite global defaults or business details.
      Include only approved links that resolve to existing routes; record
      omitted future 006/010 links. Preserve canonical, Open Graph/Twitter,
      sitemap, `llms.txt`, and preview indexing behavior. **Task log
      (2026-11-19):** updated the Home title fixture and Home-specific
      description, applied those two values to the production dataset, and
      omitted links to unimplemented capability routes. Global descriptions,
      contact details, social links, and the hero image were preserved.

- [x] **T5 — Validate interim Home fixtures and technical regressions** ·
      _Covers:_ HOME-R1, HOME-R2, HOME-R5, HOME-R6, HOME-R8, HOME-R11 · _Blocked
      by:_ T1, T2, T4 · _Verify:_ parse both seed JSON files and check section
      order, one unique `booking` anchor, both Home CTA targets, six capability
      cards, four process steps, and the six FAQ references' matching seed
      records. Run lint, typecheck, and Vitest. Do not run browser, visual, axe,
      Lighthouse, or manual UX checks; those remain deferred to T8. **Task log
      (2026-11-19):** seed structure/content assertions, `git diff --check`,
      `npm run lint`, `npm run typecheck`, and `npm test` pass (43 files, 358
      tests). Updated the focused Home renderer test for seven sections and the
      copy-only placeholder. Browser, visual, axe, Lighthouse, and manual UX
      checks remain deferred to 011.

## Phase B — Pre-launch content and UX gates (deferred to 011)

- [ ] **T6 — Approve final Home copy and hero image** · _Covers:_ HOME-R2,
      HOME-R3, HOME-R5, HOME-R6, HOME-R8, HOME-R11 · _Blocked by:_ T2, T3, T4 ·
      _Verify before 011 launch readiness:_ owner approves or revises the full
      Home copy inventory: hero, trust bar, six capabilities and link
      destinations, CTA, process, six FAQ questions/answers, booking
      introduction, title, description, and any social-image text. Owner
      supplies/confirms the hero asset's site-use license, attribution
      requirements, alt/decorative treatment, and mobile/desktop hotspot/crop.
      Document the approved source and attribution without credentials. This is
      not a prerequisite for implementing 006.
  - **Progress (2026-12-01):** Owner supplied Shutterstock image
    `shutterstock_2376762369.jpg`, confirmed it is licensed for use on the
    website, and stated no attribution is required. Owner selected descriptive
    alt text: "Trillium Lake Mt Hood Oregon at Sunset". Final copy and
    mobile/desktop hotspot/crop approval remain outstanding; T3 is still a
    prerequisite.
- [ ] **T7 — Apply approved copy and licensed photo** · _Covers:_ HOME-R2,
      HOME-R3, HOME-R6, HOME-R8, HOME-R11 · _Blocked by:_ T6 · _Verify before
      launch:_ update only approved Home fields, referenced FAQ content, and
      authorized Home settings using targeted CMS edits. Replace the gradient
      with the approved licensed asset and crop; preserve unrelated settings and
      FAQ/editor changes. Confirm no `Placeholder:` copy, watermarked preview,
      gradient, or sample testimonial remains in Home's visible content,
      metadata, or FAQPage data.

- [ ] **T8 — Complete deferred UX and launch-readiness review** · _Covers:_
      HOME-R2, HOME-R3, HOME-R9, HOME-R10, and all requirements · _Blocked by:_
      T5, T7 · _Verify before launch readiness:_ run `npm run check` with final
      content and photo; confirm axe has zero violations in both themes and
      mobile/desktop Lighthouse scores 100 in all four categories, LCP ≤ 2.5 s
      (target 2.0 s), and CLS ≤ 0.1. Complete all deferred browser and manual
      checks: section/CTA behavior, FAQPage parity, metadata, card destinations,
      booking states after 009, keyboard, VoiceOver, 400% zoom, 320 px reflow,
      reduced-motion, authenticated Presentation, publish-refresh, and visual
      Figma comparisons at 375, 768, 1280, and 1920 px in light/dark. Record
      findings under `specs/005-home-page/review/`, fix blockers, and obtain
      owner sign-off as part of 011 before launch.

## UX review

- [ ] Deferred to T8 / 011 launch readiness: AI review agent compares
      screenshots with the spec checklist and Figma frames; write findings to
      `review/findings.md`
- [ ] Fix blocking findings
- [ ] Owner signs off
