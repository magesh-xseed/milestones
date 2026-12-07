# Homepage and detail-page patterns

Use this reference when extending the existing site or choosing a section model for a new design. The logo and shared navigation identify the current Home as `home.html`. Read the current markup and final CSS overrides before borrowing a section. Paths here are relative to the site folder.

| Section in `home.html` | Role and composition | Source and destination |
| --- | --- | --- |
| Hero | Establish the K–8 promise, “Every child can learn better.” Use an oversized left-aligned title, child-led image, handwritten note, scroll cue, and explicit play control. | `assets/joyful-child-running-through-sunlit-park-uniform.png`, `assets/ceo-white.png`, `assets/xseed-story.png`, `assets/XSEEDStory.mp4`. Reuse `assets/hero-video-modal.css` and `assets/hero-video-modal.js` for this video interaction. |
| `#philosophy` | Move from the promise to the belief about human potential. Pair a short editorial statement with the paper-plane image and a strip naming child outcomes. | `assets/xseed-home2.png` → `our_philosophy.html`. |
| `#method` | Show how the belief becomes a lesson. Use an ordered list with numbered steps, short descriptions, and illustrated icon discs. Desktop reads across and mobile stacks. Preserve Aim → Action → Analysis → Application → Assessment. | See `.steps` and the inline SVG symbols and animations → `our_method.html`. |
| `#impact` | Shift from method to evidence. Place a compact group of labeled metrics beside the classroom scene and link to the evidence page. Use approved figures and labels when extending the design. | `assets/xseed-home3.png` → `impact.html`. |
| `#ecosystem` | Show how the shared belief supports different users. Use the active `.eco-grid`, product artwork, and short benefit statements. Give each product an accessible name, including when its wordmark is part of the artwork. Use links and interactive affordances only for supplied destinations. | Six `assets/home-ecosystem-*.png` images for the Teaching App, Parent App, Academy, Test Maker, Learnometer, and Book Pack. |
| `#careers` | End the story with an invitation to join. Pair the primary CTA with the golden-hour group photo and short handwritten note. | `assets/xseed-home4.png` → `careers.html`. |
| Shared footer | Give visitors another route to discover, learn about XSEED, and connect. | Use the `.shell-site-footer` markup and existing contact and social destinations. |

## Detail-page patterns

| Page | Story and layout | Useful references |
| --- | --- | --- |
| Philosophy | Move from the belief that children learn by doing to the five moments of learning, the value of iteration, adults’ role, and who children become. Use open editorial statements, explanatory diagrams, and a progression through Do → Think → Question → Apply → Grow. | `our_philosophy.html`, `assets/philosophy-banner-right.png`, the learning river, and the iteration loop |
| Method | Introduce the origins, expand the five steps into numbered illustrated entries, show independent application, and explain why experience comes first. Follow Aim → Action → Analysis → Application → Assessment for the teaching method. | `our_method.html`, `assets/method-section1.png`, and the illustrated step entries under `#steps-section` |
| Impact | Start with a specific outcome, link to the underlying evidence, then widen the view to long-term results, learner outcomes, and geographic reach. Pair prominent figures with readable units, labels, and context. Use classroom imagery and map labels to support the story. | `impact.html`, `assets/impact-section1.png`, the evidence block, and the map in `#where-we-work` |
| Careers | Follow a photo-led recruiting headline with open roles, the reasons to join, working expectations, and one closing action. Use scannable role rows with title, location, requirements, experience, and a clear application link. Keep these fields readable in the stacked mobile view. | `careers.html`, `assets/xseed-home4.png`, `assets/careers-section3.png`, and the open-roles list |

## Existing site implementation

- Use the active `.shell-header`, `.shell-navigation`, and `.shell-site-footer` with `assets/site-shell.css` and `assets/site-shell.js`. Keep active page state, the skip link, mobile disclosure, and the existing Contact Us tab and dialog. Test the contact interface with a mocked response when exercising submission.
- Philosophy, Method, and Impact share their editorial hero base in `assets/philosophy.css`. The base uses a full-width photo, left-aligned copy, and desktop minimum height of 490px. Read page-level image and mobile overrides before adapting it. Careers has its own hero and role-list styling.
- For Home, use the effective `.hero-title` rule and the section-specific overrides. The desktop fit calculation remeasures after fonts load and on viewport changes. Use the naturally sized ecosystem as a model when copy or cards need more vertical room.
- Home uses GSAP 3.12.5, ScrollTrigger, and optional Lenis. Reuse `assets/philosophy.js` and page-local setup where applicable. Keep masks on inner lines, construct the full timeline before attaching its trigger, and preserve the `pageshow` logic that refreshes positions and finishes reveals above the restored scroll position.
