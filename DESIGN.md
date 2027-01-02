# Portfolio redesign — After hours

Complete creative direction and publication to https://kshvvvv.is-a.dev/ are authorized. The rejected ivory/vermilion design was too bright and orderly. All four reference sites were visually inspected. Borrow compositional confidence, object-led storytelling and expressive scale, never their artwork or identity.

## Exact implementation checklist before code

- [x] Preserve static HTML/CSS/JS, CNAME, authentic Axiom assets, download/source/social/learning links. No invented projects.
- [x] Palette: background #111310, raised surface #1B1E19, text #E1E1D8, secondary #A9AEA1, sage #BAC7A6, rule #373D32. No large pale surfaces or saturated accents. Screenshots stay unchanged.
- [x] Type: local Instrument Serif regular/italic display, Geist body/nav, Geist Mono metadata at least 11px. Body 16px/1.7; desktop lead 21px, mobile 17px; hero clamp(140px,24vw,380px), with 29.5vw name on phones (94px at 320px); section heads clamp(64px,8vw,126px).
- [x] Layout: max1440px, gutters56/32/22px; header76px desktop,68px mobile; desktop hero720px, mobile at least640px; section spacing140px desktop/88px mobile; breakpoints1100/760/480/360px.
- [x] Hero: original unfurling metallic sculpture, huge layered serif name, personal intro, equally weighted development/visual links and direct nav. No math, glyph demo, loader, forced sound or artificial cursor.
- [x] Artwork: assets/after-hours.svg,900x900, transparent surroundings, four broad asymmetric curled ribbons with blunt rolled ends, dark folds and restrained silver/sage highlights. Reuse a distinct crop for creative poster; identify it as site artwork, never a personal portfolio claim.
- [x] Axiom: dark gallery,4 selectors,540px portrait sources, native modal, modifier-click fallback, Escape/focus return, existing download/source and factual motivation.
- [x] Creative: full-size art-directed poster and video/Photoshop descriptions with equivalent visual weight; honest note that selected edits arrive later. About retains JEE and learning; contact retains3 socials.
- [x] Motion:900ms single entrance, pointer tilt at most4deg and hero scroll drift at most32px, event-driven frames only. Reduced motion removes transforms/transitions/smooth scroll. No-JS content visible.
- [x] Accessibility: skip, logical headings,44px controls, focus/contrast, descriptive images, no overflow320/412/768/1024/1536, short-screen and keyboard checks.
- [x] Update index.html/styles.css/main.js/404.html/README.md/DESIGN.md/favicon.svg/og-editorial.png; add after-hours.svg. Retain local font/license additions and obsolete knot removals.
- [x] Full reread; HTML/CSS/JS validation, links/assets, axe, browser desktop/mobile/dialog/selectors/no-JS/reduced-motion. Release procedure: commit only task files, push main without force, verify the live custom domain.

## Validation evidence

- HTML Validate: index.html and 404.html passed with zero errors/warnings. CSSTree stylesheet/property validation and Node JavaScript syntax passed.
- Full source reread and independent code review completed; tablet artwork overflow, navigation target widths and poster transition cascade fixed. Local asset paths, fragment targets and CNAME checked.
- axe-core WCAG A/AA: zero violations,21 passed checks. One incomplete contrast rule covers two serif practice labels; actual sage/background contrast calculated as9.88:1 and geometry reviewed manually. Audit fixture reveals decorative entrance nodes before scanning.
- Browser widths320,412,768,1024 and1536px had no horizontal document overflow after correction. A768x420 short viewport also passed geometry. Physical Pixel and Safari were not available. Browser viewport override screenshots were scaled unexpectedly by the extension, so phone geometry and computed styles were checked directly in addition to visual inspection.
- Gallery: all4 selectors update image/description; portrait Academics and Home sources, native modal open/close, Escape and focus return verified. Modifier-click fallback reviewed in source.
- Hero pointer response, once-only scroll reveal, hash target reveal and Silver/Sage mouse/keyboard controls verified. Light controls remain64x44px at320px. No continuous rendering loop, framework or runtime dependency. Final JavaScript roughly7.3KB uncompressed/2.3KB gzip; artwork10.2KB. These are file sizes, not device-memory measurements.
- Reduced-motion stylesheet branch checked directly: native scroll auto, animation none, transition0s, sculpture transform none, pending reveal content visible. This tests the branch without changing the operating system preference.
- No-JavaScript fixture: all content visible, lighting controls hidden and screenshot links intact. Matching404 and1200x630 share image inspected. No browser console errors in the normal preview.
- Temporary audit fixtures removed before release.

## Interaction refinement requested before publication

- [x] Keep portfolio content primary and add visible, purposeful interaction with no new runtime dependency or media.
- [x] Hero artwork responds to fine pointers with at most 4deg rotation and 12px lateral movement; settle in 450ms. Disable entirely for touch and reduced motion.
- [x] Add two 44px lighting controls to the visual study: Silver (default) and Sage. Switch artwork tint/brightness and background over 500ms; show pressed state and preserve text contrast. Controls hidden without JavaScript. No autoplay or persistent state/storage.
- [x] Reveal section headings, gallery, poster, about and contact once on entry using IntersectionObserver: 600ms, 18px travel, no stagger greater than 120ms. Observe only off-screen elements, unobserve once visible and disconnect after completion. Content stays visible without JavaScript and with reduced motion.
- [x] Give links/arrows and primary actions restrained hover/focus feedback: arrows 3px, button at most 2px lift, 180–240ms. All functions remain keyboard/touch accessible.
- [x] Read every modified file fully and repeat relevant syntax, accessibility, responsive and browser interaction checks before committing and publishing. No claim of measured device memory without profiling.
