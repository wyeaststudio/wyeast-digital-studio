# 008 — About page: Spec

**Status:** Approved (About hero revision, 2026-11-29) · **Owner:** Wy'east Digital Studio · **Design:** Existing Home and Services patterns

## Summary

Create an About page at `/about` that helps prospective clients understand who Wy'east Digital Studio is, what it does, and how it approaches its work. Build on the existing page builder and site shell, with an appropriate next step for visitors. The studio's story and factual claims require owner input; they must not be invented.

The owner has confirmed that Figma is no longer used and approved the corresponding constitution amendment. Home and Services are the approved visual references for this feature. The requested hero revision uses the existing Services overview gradient and decorative pattern.

The site is in development until the owner is ready for release. About content and behavior can be verified locally or in an authorized test environment; deployment-specific checks occur after release-server setup and before launch. Design revisions, copy updates, optimization, and UX checks precede release-server setup.

## Existing site context

- Home introduces bespoke websites for small businesses in Portland and the Pacific Northwest, with accessibility, performance, discoverability, a process section, and a copy-only booking placeholder.
- Services uses a page-builder page with a simple page heading, introductory text, cards, the shared process section, and a CTA to `/#booking`.
- The existing header and footer already link to `/about`. The page builder supports rich text, feature grids, CTA banners, and other reusable sections; an image-backed hero requires an image asset.
- Existing Home and Services copy is provisional; it is context for visual patterns and voice, not independent confirmation of business facts.

## Users and scenarios

- **Prospective client:** learns who is behind the studio, what matters to it, and whether its approach fits their needs.
- **Search visitor:** lands directly on `/about`, understands the studio, and can find a relevant next step.
- **Content editor:** edits, previews, and publishes the About content without a code release.
- **Keyboard or screen-reader user:** reads a clear heading structure and follows meaningful links without relying on a mouse.

## Requirements (EARS)

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| ABOUT-R1 | THE SYSTEM SHALL provide an About page at `/about`, composed from the existing Sanity page builder and displayed within the shared site shell. | - The `page` document has a unique `about` slug and renders at `/about` with exactly one `h1`.<br>- Its first section uses the existing `gradientHeroSection` block, with the Services overview's gradient and decorative pattern.<br>- Existing header and footer About links resolve to the page when it is published.<br>- The page remains editable as ordered reusable sections, not a one-off hard-coded template. |
| ABOUT-R2 | THE SYSTEM SHALL explain who Wy'east Digital Studio is, what it does, and its approach in clear, approachable language based on owner-provided information. | - The owner supplies or confirms the studio identity, people to mention, story, audience, approach, and any factual claims before About copy is written.<br>- A dedicated writing task gathers these details and drafts the About copy for owner review; unknown facts are not inferred from provisional site copy.<br>- No invented biography, credentials, history, client, testimonial, price, timeline, guarantee, or service commitment is presented as fact. |
| ABOUT-R3 | WHEN the About page offers a next step, THE SYSTEM SHALL use a working, clearly labeled destination and accurately describe what is available. | - Before 009, the CTA uses the existing `/#booking` copy-only placeholder and does not claim that booking is available.<br>- After 009, the destination and wording follow its approved contact or booking experience.<br>- No form, scheduler, mock availability, or broken internal link is introduced by 008. |
| ABOUT-R4 | THE SYSTEM SHALL provide About-specific SEO metadata through the existing SEO system and render indexable content server-side. | - The published page has its own title, description, canonical URL, Open Graph and Twitter metadata, and appropriate indexing behavior.<br>- A published indexable About page appears in the sitemap and `llms.txt`; a missing, unpublished, or noindex page does not.<br>- Structured data contains only applicable, verified information consistent with visible content; no person or credentials are invented. |
| ABOUT-R5 | WHEN an editor previews or publishes the About page, THE SYSTEM SHALL preserve the existing Visual Editing and publish-refresh behavior. | - Presentation opens `/about` and supports editing its sections in draft preview.<br>- Publishing or unpublishing updates the public page and relevant discovery outputs through existing invalidation without a redeploy.<br>- Draft-only editing data is absent from public responses. |
| ABOUT-R6 | THE SYSTEM SHALL make the About page responsive and accessible in light and dark themes. | - The page uses semantic landmarks, one `h1`, logical heading order, meaningful link names, keyboard access, visible focus, and reduced-motion behavior.<br>- The gradient hero and decorative pattern remain legible and non-obstructive in both themes and at supported viewport sizes.<br>- Applicable Playwright and axe checks pass in both themes; manual keyboard, screen-reader, zoom, and reflow checks are included in the UX review. |
| ABOUT-R7 | THE SYSTEM SHALL meet the constitution's performance and image requirements for the About page. | - Lighthouse scores 100 in Performance, Accessibility, Best Practices, and SEO on mobile and desktop; Core Web Vitals follow constitution §6.<br>- Any included image is authorized for site use, has descriptive alt text or an explicit decorative designation, and follows the existing image and loading requirements.<br>- No image, biography, or visual treatment is invented as a substitute for missing owner input. |
| ABOUT-R8 | WHEN About content is seeded or updated, THE SYSTEM SHALL preserve existing editor-managed content and drafts. | - Fresh-dataset content is reproducible without replacing existing documents on reruns.<br>- Existing published or draft About content is inspected before any live write; updates require explicit owner authorization and a conflict-safe, field-scoped approach defined in the approved plan.<br>- Final About copy and any imagery receive owner approval before launch. |

## Content model (Sanity)

- Use the existing `page` document, its unique slug and SEO object, and its ordered section array.
- The content covers a page introduction, the studio's story and approach, and a next step. The first section uses the existing `gradientHeroSection`; preserve its current “Meet Kelly” heading as a level-two heading in the hero body, followed by its existing introductory copy. Keep the remaining sections and their order unchanged.
- Reuse existing section blocks where they fit; a new block or field requires justification and approval in the plan.

## Non-functional requirements

- Apply the constitution's accessibility, performance, security, and SEO requirements. Use existing design tokens and mobile-first layouts.
- Use owner-confirmed details for provisional copy during implementation; final copy and imagery require owner approval before launch in 011.
- Preserve the existing site shell, other pages, editor-managed content, and draft data.
- Final UX review and content approval remain in 011 and precede release-server setup; this does not waive applicable automated gates. Verify the actual deployed publish webhook and discovery outputs after release-server setup and before launch.

## UX review checklist

- [ ] Compare the page with the approved Home and Services design references at 375, 768, 1280, and 1920 px in light and dark themes.
- [ ] Confirm the About hero uses the Services overview's gradient and decorative pattern, with readable content and no clipping or obstruction.
- [ ] Confirm one `h1`, a logical reading order, legible copy, and an accurate, usable CTA.
- [ ] Check keyboard access, focus visibility, screen-reader announcements, reduced motion, 400% zoom, and 320 px reflow.
- [ ] Verify metadata, sitemap, `llms.txt`, Visual Editing, and publish refresh.
- [ ] Confirm owner approval of the About story, factual claims, final copy, and any imagery before launch.
- [ ] Record findings, fix blockers, and obtain owner UX sign-off in 011.

## Out of scope

- Contact forms, scheduling integration, spam protection, and privacy notice (009).
- Invented personal details, testimonials, client history, or performance/compliance guarantees.
- Changes to the Services inventory or a standalone Process page.
- Unrelated site-wide redesign or changes to existing editor content.

## Owner input for the writing task

The dedicated writing task will ask who is behind the studio, what visitors should know about them, why the studio was created, whom it serves, and what distinguishes its approach. It will also establish which names, roles, experience, location, claims, topics, personal details, images, and links may be published. If imagery is desired, the owner will identify its source, permitted use, and alt text or decorative status. The writer must not guess missing facts.

## Resolved owner decisions

- Figma is no longer used; the owner approved the constitution amendment replacing its design and UX-review role.
- Owner-confirmed details may be used in provisional copy during implementation; final copy approval remains in 011.
- Use the existing `/#booking` placeholder as the interim About CTA.
- Development work, including design, copy, optimization, and UX review, precedes release-server setup. The owner determines when the site is ready for release.

## Open questions

- No unresolved scope decisions. The writing task must gather the owner inputs listed above before drafting the story.
