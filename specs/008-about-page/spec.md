# 008 — About page: Spec

**Status:** Approved (Who We Are background revision, 2026-11-29) · **Owner:** Wy'east Digital Studio · **Design:** Existing Home and Services patterns

## Summary

Create an About page at `/about` that helps prospective clients understand who Wy'east Digital Studio is, what it does, and how it approaches its work. Build on the existing page builder and site shell. The studio's story and factual claims require owner input; they must not be invented.

The owner has confirmed that Figma is no longer used and approved the corresponding constitution amendment. Home and Services are the approved visual references for this feature. The hero uses the existing Services overview gradient and decorative pattern. On 2026-11-29, the owner requested a new Mission section immediately after the hero and approved its provisional wording. The owner subsequently requested replacing the hero's “Meet Kelly” content with the services paragraph from “A thoughtful foundation,” without that heading.

The owner requested a less centered, less row-heavy About layout: combine “Our Mission” and “Why Wy'east” into one responsive split section, followed by a founder section introducing Kelly Gibbens. The owner chose not to include a photo field for now and approved the provisional founder write-up below. The founder section was renamed “Who We Are,” and the About Contact section was removed. The latest request changes the founder section from the hero's gradient and decorative pattern to the standard background surface.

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
| ABOUT-R2 | THE SYSTEM SHALL explain who Wy'east Digital Studio is, what it does, and its approach in clear, approachable language based on owner-provided information. | - The owner supplies or confirms the studio identity, people to mention, story, audience, approach, and any factual claims before About copy is written.<br>- A dedicated writing task gathers these details and drafts the About copy for owner review; unknown facts are not inferred from provisional site copy.<br>- The provisional “Our Mission” section uses the exact owner-approved wording recorded in the tasks; final copy remains subject to 011 approval.<br>- No invented biography, credentials, history, client, testimonial, price, timeline, guarantee, or service commitment is presented as fact. |
| ABOUT-R3 | WHEN the About page offers a next step, THE SYSTEM SHALL use a working, clearly labeled destination and accurately describe what is available. | - Do not add a replacement page-specific CTA as part of this revision.<br>- Existing shared navigation remains available and functional.<br>- No form, scheduler, mock availability, or broken internal link is introduced by 008. |
| ABOUT-R4 | THE SYSTEM SHALL provide About-specific SEO metadata through the existing SEO system and render indexable content server-side. | - The published page has its own title, description, canonical URL, Open Graph and Twitter metadata, and appropriate indexing behavior.<br>- A published indexable About page appears in the sitemap and `llms.txt`; a missing, unpublished, or noindex page does not.<br>- Structured data contains only applicable, verified information consistent with visible content; no person or credentials are invented. |
| ABOUT-R5 | WHEN an editor previews or publishes the About page, THE SYSTEM SHALL preserve the existing Visual Editing and publish-refresh behavior. | - Presentation opens `/about` and supports editing its sections in draft preview.<br>- Publishing or unpublishing updates the public page and relevant discovery outputs through existing invalidation without a redeploy.<br>- Draft-only editing data is absent from public responses. |
| ABOUT-R6 | THE SYSTEM SHALL make the About page responsive and accessible in light and dark themes. | - The page uses semantic landmarks, one `h1`, logical heading order, meaningful link names, keyboard access, visible focus, and reduced-motion behavior.<br>- The gradient hero and decorative pattern remain legible and non-obstructive in both themes and at supported viewport sizes.<br>- Applicable Playwright and axe checks pass in both themes; manual keyboard, screen-reader, zoom, and reflow checks are included in the UX review. |
| ABOUT-R7 | THE SYSTEM SHALL meet the constitution's performance and image requirements for the About page. | - Lighthouse scores 100 in Performance, Accessibility, Best Practices, and SEO on mobile and desktop; Core Web Vitals follow constitution §6.<br>- Any included image is authorized for site use, has descriptive alt text or an explicit decorative designation, and follows the existing image and loading requirements.<br>- No image, biography, or visual treatment is invented as a substitute for missing owner input. |
| ABOUT-R8 | WHEN About content is seeded or updated, THE SYSTEM SHALL preserve existing editor-managed content and drafts. | - Fresh-dataset content is reproducible without replacing existing documents on reruns.<br>- Existing published or draft About content is inspected before any live write; updates require explicit owner authorization and a conflict-safe, field-scoped approach defined in the approved plan.<br>- Final About copy and any imagery receive owner approval before launch. |
| ABOUT-R9 | THE SYSTEM SHALL present “Our Mission” and “Why Wy'east” together in one responsive section. | - Preserve their existing headings and copy in editable page-builder content.<br>- Show “Our Mission” first and “Why Wy'east” second: side by side on desktop and stacked in that order on mobile.<br>- Keep both headings in a logical page hierarchy and avoid clipping or horizontal overflow in either theme. |
| ABOUT-R10 | THE SYSTEM SHALL introduce the studio's founder in a “Who We Are” section immediately after the split section. | - Use `bg-background` and its accessible foreground, without the hero gradient or decorative pattern, in both themes and at supported viewport sizes.<br>- Identify Kelly Gibbens as founder, designer, and developer and use the owner-approved provisional write-up: “Kelly Gibbens is the founder, designer, and developer of Wy'east Digital Studio. He brings more than 10 years of enterprise development experience to creating custom websites with accessibility and performance in mind.”<br>- Do not include a photo or photo field for now; any future imagery requires an approved revision and an authorized source with appropriate alt text. |
| ABOUT-R11 | THE SYSTEM SHALL omit the Contact section from the About page. | - Remove the existing “Take the next step” section and its form from About without introducing a replacement section.<br>- Preserve the shared site navigation, Contact page, and contact sections on other pages. |

## Content model (Sanity)

- Use the existing `page` document, its unique slug and SEO object, and its ordered section array.
- The content order is the page introduction, a single section containing “Our Mission” and “Why Wy'east,” and “Who We Are.” The first section uses the existing `gradientHeroSection` and retains “About” as its `h1`, followed by the existing services paragraph without a subheading. Preserve the existing Mission and Why Wy'east copy in the split section and the founder content in “Who We Are.” Remove the About Contact section without adding a replacement.
- Reuse existing section blocks where they fit; a new block or field requires justification and approval in the plan.

## Non-functional requirements

- Apply the constitution's accessibility, performance, security, and SEO requirements. Use existing design tokens and mobile-first layouts.
- Use owner-confirmed details for provisional copy during implementation; final copy and imagery require owner approval before launch in 011.
- Preserve the existing site shell, other pages, editor-managed content, and draft data.
- Final UX review and content approval remain in 011 and precede release-server setup; this does not waive applicable automated gates. Verify the actual deployed publish webhook and discovery outputs after release-server setup and before launch.

## UX review checklist

- [ ] Compare the page with the approved Home and Services design references at 375, 768, 1280, and 1920 px in light and dark themes.
- [ ] Confirm the About hero uses the Services overview's gradient and decorative pattern, with readable content and no clipping or obstruction.
- [ ] Confirm the hero retains the “About” h1 and displays the services paragraph without a “Meet Kelly” or “A thoughtful foundation” heading.
- [ ] Confirm “Our Mission” and “Why Wy'east” share one section, display in the approved order side by side on desktop and stacked on mobile, and remain readable in both themes.
- [ ] Confirm “Who We Are” follows the split section, uses `bg-background` without the hero gradient or pattern, and presents Kelly's name, roles, and approved provisional write-up without a photo.
- [ ] Confirm the About Contact section is absent and shared navigation remains usable.
- [ ] Confirm one `h1`, a logical reading order, and legible copy.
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
- The owner approved inserting “Our Mission” immediately after the hero and approved the provisional statement in the tasks; a live Sanity write requires separate authorization.
- The owner requested moving only the services paragraph from “A thoughtful foundation” into the hero, replacing “Meet Kelly,” and removing the original section and its Lighthouse-target paragraph.
- The owner chose “Our Mission” followed by “Why Wy'east” in the split section, no photo field for now, and the provisional founder write-up in ABOUT-R10. The founder section was initially called “Our Story.”
- The owner requested “Who We Are” as the founder heading, the hero's gradient and decorative pattern instead of the solid primary background, and removal of the About Contact section. Shared navigation and other pages are unaffected.
- The owner subsequently requested `bg-background` for “Who We Are” in place of its gradient treatment.
- Development work, including design, copy, optimization, and UX review, precedes release-server setup. The owner determines when the site is ready for release.

## Open questions

- No unresolved scope decisions. The writing task must gather the owner inputs listed above before drafting the story.
