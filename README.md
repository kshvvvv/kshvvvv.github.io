# Keshav · kshvvvv.is-a.dev

A personal portfolio for code, cuts and curiosity. An intact italic Keshav name bends along a living ink baseline, surrounded by a botanical line drawing and twelve small responsive marks. Development and visual practice have equal entry points. Axiom is a real project; selected video edits and Photoshop work will be added when ready.

## Preview and deployment

Serve the repository root with a static HTTP server. For example, with Python installed:

    python -m http.server 4173

Open http://localhost:4173/. The site has no build step, analytics, third-party runtime or external font request. GitHub Pages publishes the root of main. CNAME retains kshvvvv.is-a.dev.

## Artwork and motion

The opening is a continuous SVG composition. Desktop cursor position influences local ink displacement, the curved name baseline, an outline echo and the seven-petalled botanical form. The twelve drawn marks float, move away from the nearby field and return with a spring response. The name itself has no click action or preset poses.

The artwork animates at approximately 30 frames per second while visible, including a small idle wave on desktop. Phones use an automatic moving field. Pause motion freezes the hero; Resume motion restarts it. The animation stops when the artwork leaves the viewport or the page is hidden. Measurements are cached outside animation writes. Native scrolling remains available; there is no canvas, WebGL, video or sound.

On a supported phone in a secure context, Enable tilt offers optional local device-orientation input. Permission is requested only after that action, where the browser requires it. Six readings calibrate the comfortable holding position; screen rotation is accounted for and tilt is bounded. Disable tilt returns to the automatic field. Denied permission, unavailable or missing readings, and readings that stop all leave the automatic animation available, with a status message and retry action. Sensor listeners detach while paused, offscreen or hidden. Orientation readings stay in the page and are not sent to a server.

Reduced motion stops the hero animation and sensors, resets its baseline and decorations, and removes entrances, transitions, scroll effects and smooth scrolling. Without JavaScript, the static name and every portfolio section remain visible, enhancement controls stay hidden, and screenshot links open the original images.

## Content and files

- index.html contains the typographic opening, equal Code and Visuals destinations, the Axiom project, creative type study, about and contact.
- styles.css uses black olive #171914, ivory #DEDBCC and soft sage #BFC8AF, with warm #C9A587 botanical linework. Geist, Instrument Serif and Geist Mono are local fonts. The 404 page shares this identity.
- main.js coordinates artwork, tilt, motion controls, the India clock, current year and navigation location.
- Four screenshot selectors switch the Axiom gallery. Home and Academics use portrait assets below 540px. The native enlargement dialog supports Escape, its close button and focus return. Modifier-clicks preserve normal link behaviour.
- The CUT / compose / REPEAT study has three authored takes through its Another take button. It is labelled as a study made for this site. Under reduced motion, take changes are immediate.
- assets/og-editorial.png is the 1200×630 social preview. DESIGN.md records implementation details, verification evidence and remaining manual checks.

## Adding creative work

Add actual exports under assets/ and place a semantic figure or linked case study within the creative section. Replace the note about sharing work later when real pieces are present. Keep video audio user-initiated and provide a poster and accessible controls.

## Assets and licenses

The Axiom mark and screenshots come from the existing Axiom project and use sample study data. The ink artwork and creative type study were composed for this site. Geist and Geist Mono are local WOFF2 fonts under the SIL Open Font License 1.1; see assets/geist-LICENSE.txt and assets/geist-mono-LICENSE.txt. Instrument Serif regular and italic are self-hosted under the same license; see assets/instrument-serif-LICENSE.txt.

## Verification status

Browser checks passed at 320, 412, 768, 1024 and 1536px widths, with no horizontal overflow. The continuous cursor field, spline, springs, visibility stopping, Pause/Resume controls, four gallery selectors and phone dialog Escape/focus return were exercised. A narrow no-JavaScript page and a forced reduced-motion fixture remained static and readable. Simulated orientation checks covered permission, calibration, left/right input, pause/resume, missing readings and denial fallback.

Physical phone sensors, the actual operating-system reduced-motion setting and screen-reader output have not been tested. Static-check and deployment evidence are recorded separately in DESIGN.md; browser preview results alone do not establish publication.
