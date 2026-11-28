# 007 — Process page: Spec

**Status:** Approved · **Owner:** Wy'east Digital Studio · **Design:** New design in the existing Wy'east Figma file

## Summary

Give prospective clients a clear picture of how a website project moves from an initial conversation to launch and handover. The Process page supports inquiries by explaining what to expect without promising a fixed price, timeline, outcome, or level of ongoing support.

The owner authorizes a new design and provisional seed copy. Use the best available visual design agent to create the design using the existing Figma system; final content approval and UX review remain launch gates in 011.

## Users and scenarios

- **Prospective client:** reads the project stages, understands the next step, and can find the current booking information.
- **Content editor:** changes the page's sections and SEO information in Sanity and previews the result before publishing.

## Requirements (EARS)

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| PROCESS-R1 | THE SYSTEM SHALL provide a Process page at `/process` using the existing page builder and site shell. | - A published `page` document with slug `process` renders at `/process`.<br>- The page has exactly one `h1` and a logical heading order.<br>- The design uses the existing Figma design system and is created specifically for this page. |
| PROCESS-R2 | THE SYSTEM SHALL explain the project process in clear, ordered stages. | - Provisional copy describes the existing Home fixture's working stages: discovery and planning, design and build, testing and refinement, and launch and handover.<br>- The descriptions explain the purpose of each stage without implying a fixed scope, price, timeline, guaranteed outcome, or support agreement. |
| PROCESS-R3 | WHEN 009 is unavailable, THE SYSTEM SHALL direct the page's call to action to the Home booking placeholder. | - The CTA has a clear label and resolves to `/#booking`.<br>- The page does not claim that booking is available or add a form or scheduler.<br>- When 009 is available, the CTA is updated to its approved experience and fallback. |
| PROCESS-R4 | THE SYSTEM SHALL provide page-specific metadata and discovery through the existing SEO system. | - Title, description, canonical URL, Open Graph and Twitter metadata are page-specific.<br>- The published, indexable page appears in sitemap and `llms.txt`; an unpublished, missing, or noindex page does not. |
| PROCESS-R5 | WHEN an editor previews or publishes the Process page, THE SYSTEM SHALL use the existing Visual Editing and cache invalidation paths. | - Presentation resolves the page to `/process` and supports click-to-edit for its sections.<br>- Published content and metadata refresh through existing cache tags without a redeploy.<br>- Draft-only editing data is absent from public responses. |
| PROCESS-R6 | THE SYSTEM SHALL render the page server-side and meet the constitution's accessibility, responsive design, and performance requirements. | - The page works at mobile and larger viewports in light and dark themes, with semantic landmarks, keyboard access, visible focus, and reduced-motion behavior.<br>- Playwright, axe, Lighthouse, and manual checks pass at the 011 UX gate. |
| PROCESS-R7 | THE SYSTEM SHALL make the Process page discoverable through primary navigation and a contextual link on Home. | - Both links are meaningful and resolve to the published `/process` page.<br>- No link to a missing Process page is introduced. |
| PROCESS-R8 | THE SYSTEM SHALL retain clearly identified provisional copy and imagery until owner approval for launch. | - Seed content is documented as interim and avoids unsupported claims.<br>- Any image is licensed or locally created, has alt text or an explicit decorative flag, and is replaced or approved before launch.<br>- Seeding does not overwrite existing editor content. |

## Content model (Sanity)

- Use the existing `page` document, `seo` object, and ordered reusable `pageSections` array.
- Reuse the `processStepsSection` for the working process stages, with additional existing sections where the approved design calls for them.
- Reuse shared FAQ references only if relevant, and the existing CTA/link pattern. Do not duplicate reusable FAQ content.
- No new schema or content type is assumed. Any required new block or dependency needs a plan update and approval.

## Non-functional requirements

- Use mobile-first layouts, existing design tokens, and the approved Figma design once created.
- Keep all text plain-language and provisional; avoid unconfirmed operational or business claims.
- No 009 contact, scheduling, privacy, or spam-protection functionality is implemented in 007.
- The constitution's accessibility, SEO, security, and performance requirements apply. Final browser, accessibility, performance, and visual UX checks remain in 011.

## UX review checklist

- [ ] Compare the implemented page with its Figma design at 375, 768, 1280, and 1920 px in light and dark themes.
- [ ] Confirm one `h1`, meaningful headings, a clear stage order, and a working CTA.
- [ ] Check keyboard access, focus, screen-reader announcements, reduced motion, 400% zoom, and 320 px reflow.
- [ ] Verify metadata, indexing, Visual Editing, and publish refresh.
- [ ] Obtain owner approval of final copy, imagery, and the completed UX review before launch.

## Out of scope

- Contact forms, a live booking integration, privacy notice, and spam protection (009).
- Changes to the studio's actual service commitments, prices, timelines, or support policy.
- Final launch copy and unlicensed imagery.

## Open questions

None.

## Owner direction

- 007, 008, and 009 may use newly created designs and provisional seeded copy.
- The Process page is linked from both primary navigation and Home; its design goes in the existing Wy'east Figma file. The owner approved this spec with those decisions.
- The 011 launch-readiness feature remains the UX gate.
