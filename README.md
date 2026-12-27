# Liudmyla Dyhas · Portfolio

Desktop-first homepage built with semantic HTML5, CSS, Grid, Flexbox, BEM and vanilla JavaScript. No framework or build step.

- [Figma: Home, 1440 px](https://www.figma.com/design/x2yoYZ5HhFOyXCisE4a6N3/Home?node-id=1-241)
- `index.html`: header, hero, selected work, about, skills, and contact.
- `css/reset.css`: browser defaults; `variables.css`: reusable design values; `typography.css`: font files and heading styles; `style.css`: components; `responsive.css`: desktop adjustments and reduced motion.
- `assets/`: source Figma raster/vector assets, font subsets, and their licenses.

## Run locally

From this folder, run `python3 -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765/. Stop the server with Ctrl+C. VS Code is the editor; no extensions are required.

## Design rules

- The Figma frame is 1440 px wide, with 1280 px of content and 80 px margins. The outer site is capped at 1920 px, and the same centered 1280 px content limit holds at 1440 px and above.
- The Projects grid has two flexible columns with a 16 px gap at the base width. Card artwork uses the design's 600:348 ratio. Each image layer is stored locally.
- Main Figma swatches: surface `#08080a`, footer `#1c1c1f`, primary text `#fbfaf8`, muted text `#b3b3b3`, button `#24150f`. DM Sans handles headings and captions; EB Garamond handles body and controls.
- At 1440 px the hero is 96/128 px and section titles 64/80 px. The hero paragraph is 24/36 px. Below 1440 px, `clamp()` scales typography, spacing and gutters within desktop limits. No viewport scaling is used.
- Reusable components use `.block__element` and `.block--modifier` naming. Keep semantic links and buttons distinct; give keyboard focus a visible outline; respect reduced motion. The underlined action derives from the Figma link treatment. Pill hover/pressed opacity is a proposed treatment where no exact variant was available.
- Desktop QA targets: 1024, 1280, 1440, 1600, 1920, and 2560 px. Tablet/mobile composition is intentionally out of scope.

## Current limits

EN is the default language; DE, UA (`uk`), RU and ES are available. The saved preference is local to the browser. Serve the project over HTTP so the five dictionaries in `assets/locales/` can load. [Read the translation review](Portfolio-Translations.md).

## Interactive components

- `css/interactive.css` holds desktop state tokens and components; `js/portfolio.js` manages menu focus, saved language and one active category. Tags use stable IDs and never sit inside project links. Click the selected tag again to clear it.
- Both Home frames describe one page. Closed dimensions are unchanged. The open panel from Figma measures 503 × 822 at Y=84 on the 1440 base, with `#FAFAFA` fill, `#1C1C1F` text, 42 px side inset and EB Garamond Medium, 72/96 px. The panel and icon move together for 300 ms. Escape and a menu selection close it.
- Projects/About lanes are 626 × 72 px, Skills is 645 × 72 px at the base size. Only the text moves at a consistently slow linear speed, with faded edges. There is no visible play/pause button; clicking/tapping the strip or activating it by keyboard pauses it.
- The language dropdown, 3.5% project image hover, 1.5% pressed contraction and tag color inversion are proposed states using the existing palette. Filter grid transitions use 180 ms. No Show all element was added.
- More about me links to the About page. Uber has no confirmed destination. All five skill rows use native details/summary. Skills has the approved portfolio-specific introduction and five distinct descriptions, each translated into all five languages. The native accordion opens at most one panel at a time; rows and expanded content share a 16 px horizontal inset. No publishing or tablet/mobile layouts.

## Desktop verification

Checked in Chromium at 1024, 1280, 1440, 1600, 1920 and 2560 CSS pixels. All local images and both fonts loaded; internal anchors resolved; no horizontal overflow, clipped heading/card text, page exceptions or failed local resource requests. The base grid measures 1280 px at 1440–2560 px; the outer frame measures 1920 px at 2560 px. Verified Tab focus, mouse hover and pressed states, and closing/reopening UX Research. Compared a full-page 1440 px screenshot with Figma: the project taxonomy wraps instead of being clipped; the Skills subtitle is shown in a lighter color to preserve readability. The page measures 5308 px vs 5280 px in Figma. External third-party pages were not part of this browser run.

## Interactive desktop verification

Chromium passed all 24 viewport/language combinations (1024, 1280, 1440, 1600, 1920 and 2560 CSS px × EN/DE/UA/RU). No horizontal overflow, clipped heading/tag text, browser exceptions or failed local resource requests. At 1440 px the open menu measured x=937, y=84, width=503, height=822 and did not move the hero. Menu Escape restored focus, and navigation closed the menu. Checked visible keyboard focus, card hover/pressed scaling, nine tag values and filter reset/replacement, language persistence after reload, filter retention on language change, marquee pause and reduced-motion behavior. The Telegram link opened the expected contact in Chrome. Screenshots are in `qa/`. EB Garamond uses local Cyrillic subsets; DM Sans uses the system sans-serif fallback for Cyrillic characters it does not support. A specific Cyrillic headline family can be agreed separately.

## About page

- [Figma: confirmed About, 1440 × 5911](https://www.figma.com/design/x2yoYZ5HhFOyXCisE4a6N3/Home?node-id=14-780), with the white-shirt portrait. The six accordion answers are shown expanded in Figma; the website starts them closed. The menu starts closed on the site.
- Open `/about.html` or use **More about me** on Home. All five locales stay selected when navigating.
- Home remains the source for the shared header, navigation, availability pill, social links, footer and cursor markup. After changing one of those shared pieces in `index.html`, run `python3 scripts/sync_about_shell.py`. Use `--check` to check for drift. The checked-in HTML is directly served without a build and works without JavaScript for page navigation.
- `css/about.css` holds About-only layout and responsive styles. Both pages use the same controls, menu easing, accordion, cursor and navigation; no dependencies were added. When reduced motion is enabled, view reveals, cross-page transitions and the custom cursor are disabled.
- The Figma source is desktop-only. Tablet and phone reflow the same content without adding components. Employer and university names follow the supplied source; the combined Tsarsky Spa / “Dygas” label in the 2003–2009 entry is kept as shown, not interpreted as a verified employer relationship.

### Responsive units

Use `rem` for fixed CSS lengths and breakpoints (base 16px), unitless line heights, and percentages/viewport units for fluid layouts. Keep font-relative `em` for optical letter spacing, underline positioning and list indentation; canvas and pointer coordinates are measured in CSS pixels.

## Projects page

- Open `projects.html` from the Projects navigation or Home's View Projects link.
- The eight project cards reuse the established local images, links, tags and responsive grid. The new page uses the shared fixed header, theme controls, footer, five locales and cursor. Scroll reveal animates entire project cards without moving the section headers; tag filtering and reduced-motion behavior are retained.
- The desktop composition includes a portrait-led About teaser. Tablet and phone use the more compact About teaser and collection note from the supplied reference.
- `css/projects.css` contains only the page-specific, fluid Hero and teaser layout.

## Contact page

- Open `contact.html` through the Contact menu or the availability pill on Home, About and Projects. Contact links use the same verified email, LinkedIn and Telegram destinations.
- `css/inner-hero.css` is the shared rubber-layout Hero for Projects and Contact; `css/contact.css` only positions the portrait-led collaboration statement. The same theme tokens, marquee, localized content, buttons, cursor and text reveal are reused from the portfolio.

## Altercode case study

- Open `altercode.html` through the Altercode project card on Home or Projects. [Original Behance case](https://www.behance.net/gallery/260183387/Altercode).
- The case follows the provided Figma desktop export with live localized text, original source diagrams, persona images, design system samples, and preserved 15 mobile screens. Mobile uses 1rem gutters (361px content at 393px); the full-sized UI screen gallery has native horizontal swipe and snap. No source PDF or unredacted checkout image is included. Demonstration addresses and email replace personal details in the exported copies only.

System icons: original Figma collection Hugeicons Pro V3, Stroke Rounded (1.5). Existing Figma-exported custom and social glyphs preserved. Theme and carousel icons use static MIT Hugeicons Core Free Icons 4.2.1 SVG paths, no runtime dependency. Source: https://github.com/hugeicons/hugeicons.

Altercode UI gallery: manual group navigation, three complete screenshots on desktop, no autoplay. Numeric position/total pagination, keyboard, swipe and drag remain available.

Altercode projects: standalone, untitled carousel after Reflection and before the original footer. The sticky sidebar occupies 20% of the centered grid (256px at 1280px); the narrative occupies 80% with no additional gap.

More Projects carousel: mirrored perspective with a constant 12px projected gap. altercode.html?more=manual disables the spatial animation; reduced motion and smaller viewports retain manual browsing. One original card per project; no cloned controls or pagination.

Editorial UI-kit tokens for the case study: primary (existing ink), secondary heading (#E0E0E0 / #242424), body (#B3B3B3 / #50514F), and support (#929292 / #6B6B68), in dark/light order. Chapter intervals retain the existing 120px rhythm; independent transitions approach 80px at the 1440px design width, related heading-to-content gaps remain 32px. Other portfolio pages retain their approved styling.

Altercode responsive: checkpoint ca5802c preserved in Git; final sidebar uses the 20/80 grid with zero additional gap, and is hidden below 900px. UI gallery visibility is calculated from its actual container width, with continuous image sizing, eight-pixel inter-screen spacing, grouped desktop navigation and single-step navigation elsewhere. Narrow mobile screens are centered and constrained by viewport height. Pagination derives the current screen / total count from the original 15 images. The new mobile and desktop User Flow assets are exported directly from the current Figma diagram layers; the CJM textual takeaway follows the mobile Figma below 1024px. On mobile, the persona tabs are aligned left, findings are paired vertically, and Double Diamond is arranged horizontally as in the actual Figma frame. Research Methods animates only when its tags overflow. The projects orbit remains projection-correct at all widths with 8-12px visual gaps and a reduced-motion/manual fallback. No design file or deployment was changed.
