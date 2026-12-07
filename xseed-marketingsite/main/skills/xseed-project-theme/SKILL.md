---
name: xseed-project-theme
description: Design or implement XSEED Education marketing pages in a new or existing project. Apply the visual system from Home, Philosophy, Method, Impact, and Careers, including Lato editorial typography, crimson accents, child-centered photography, shared navigation, and restrained scroll motion.
---

# XSEED Education marketing theme

Build warm, confident editorial pages around children learning through experience. Lead with a clear promise, connect it to the belief or practice behind it, support it with evidence, and offer a relevant next action. Let photography, type, and spacing carry the design. Use this guide as a standalone brief for new projects. When working on the existing site, read [the homepage and detail-page reference](references/home-flow.md) for section patterns and implementation details.

## Typography

| Role | Treatment |
| --- | --- |
| Home hero | Lato 900, line-height .94, tracking .04em. The desktop title uses `clamp(2.3rem, min(4.8vw, 11vh), 6.15rem)`. Emphasize a short phrase with crimson Lato italic. |
| Home section heading | Lato 900, `clamp(44px, 5.35vw, 84px)` at desktop as a starting point, line-height around 1.01. Use compact editorial line breaks. |
| Detail hero | Lato 900 with line-height around 1.08–1.15 and tight tracking. Set selected phrases in Cormorant Garamond 700 italic with a Georgia fallback. Use crimson for primary emphasis and dark ink for a second emphasized phrase where helpful. Careers uses `clamp(36px, 4vw, 56px)` on desktop and `clamp(27px, 6.8vw, 40px)` on mobile. |
| Detail section heading | Lato 900, typically 28–52px depending on prominence, with short Cormorant Garamond italic accents in sections that use the serif treatment. Philosophy also uses crimson upright emphasis. |
| Body and introductions | Lato 400, 16–21px for main copy in a new design, line-height 1.45–1.7. Keep long paragraphs to a comfortable reading measure. Use 700 for meaningful inline emphasis. |
| Eyebrows | Home uses Lato 700, crimson uppercase, approximately 9–13px, tracking .23em. Detail heroes use an Inter 700 uppercase label at 12px with .1em tracking and a small crimson dot. Careers uses 12px Inter with .15em tracking for centered section eyebrows. |
| Navigation and actions | Inter 600–700. Use approximately 14px for principal controls and tracked uppercase for the main navigation. Keep CTA text in sentence case. |
| Handwritten notes | Caveat 400–700, typically 22–36px depending on the composition, with a slight rotation and optional pencil underline. Use for a short human aside. |

Load Lato 400/700/900 and the required italics, Cormorant Garamond 700 italic, Inter 600/700 plus any body weights needed by the controls, and the Caveat weights the design uses. Keep one semantic heading when splitting it into visual lines. Let the heading wrap when the available width changes.

## Palette and surfaces

| Role | Color or value |
| --- | --- |
| Brand crimson | `#b3283a` for actions, emphasis, active links, and small markers |
| Home canvas | `#f8f3ea` cream, `#f2eadf` sand, `#fffdf8` light cream |
| Detail canvas | `#fffdfb` warm white, `#fffefd` paper, `#f8f3ea` cream |
| Ink | `#1f1a16` on Home and `#171b22` on detail pages. Supporting copy can use `#68676a` or `#44403c` depending on the surface. |
| Supporting accents | `#dd8263` terracotta and `#d7ab58` gold in small amounts |
| Rules and panels | `rgba(31, 26, 22, .08)` for subtle rules, with white or warm translucent panels where content needs grouping |

Alternate open paper, cream, and sand surfaces to mark changes in the story. Reserve 22–28px corners and soft warm shadows for panels and overlays. Check small-text contrast, especially for crimson labels, muted copy, and content over photography.

## Layout, imagery, and controls

- Use the existing black XSEED wordmark with its proportions intact. On the site, the fixed header starts transparent, then adds a light glass surface and a compact logo on scroll. Use an active crimson underline and a disclosure menu on mobile. The compact header is 94px on desktop and 72px on mobile.
- Lead with real or approved photography of children learning, playing, and working together. Set copy to the left of a right-weighted subject on desktop. Fade from soft white behind the copy into the photo. On mobile, a vertical fade can place copy above the subject. Choose the crop for each asset and preserve expressions, hands, and learning materials when they matter.
- Home uses spacious desktop scenes with a content width of `min(89%, 1420px)`. Long sections such as the ecosystem grow naturally. Detail pages use shorter photo-led heroes and content-led editorial sections. Start with desktop gutters near 5.6–6.4vw and mobile gutters of 21–24px. At widths below 768px, stack columns and let text, photos, and controls determine section height.
- Use slim rules, generous space, and centered chapter introductions where they suit the story. Group content only where it helps scanning, such as five-step explanations, results, product grids, and job listings.
- Use a crimson pill with white Inter semibold text for the main action. The Home reference uses a 52px minimum height on desktop, 48px on mobile, and a trailing arrow. Give secondary actions a quieter text or underline treatment. Use an explicit play button for video.
- Keep navigation, footer, and contact consistent. The footer uses the wordmark, grouped links, contact and social links, and a fine legal divider. Reuse existing destinations in the site or use the destinations supplied for a new project.

## Motion and review

Reveal hero lines through masks with room for ascenders and descenders. Let the photograph settle with a subtle scale change, write on a short Caveat note, and draw its underline after the lettering starts. Trigger later sections as they enter the viewport. Reuse GSAP and ScrollTrigger where they are already part of the project. Keep all content visible with reduced motion or unavailable libraries, and settle already-passed reveals when a visitor returns to a saved scroll position.

Review desktop, short laptop, and mobile layouts for type hierarchy, image crops, text contrast, viewport overflow, and header overlap. Exercise menu and dialog keyboard behavior, focus return, CTA destinations, and reduced-motion states. Use supplied or approved figures, evidence, testimonials, and job details in new pages.
