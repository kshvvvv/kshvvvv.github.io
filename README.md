# Keshav · [kshvvvv.github.io](https://kshvvvv.github.io/)

My personal portfolio, featuring [Axiom](https://github.com/kshvvvv/AXIOM), the study app I’m building while preparing for JEE.

## Preview locally

Open `index.html` directly, or serve this directory as the site root to test absolute links on the 404 page. With Node.js installed:

```sh
npx serve .
```

There’s no build step, tracking script or third-party runtime dependency. GitHub Pages publishes the root of `main` as static files (`.nojekyll`).

## How it works

- `index.html` contains the profile, Axiom gallery, learning links and contact details. The download button points to the [latest release](https://github.com/kshvvvv/AXIOM/releases/latest) so it stays current.
- `styles.css` handles the responsive layout, local fonts and reduced-motion styles. `404.html` shares the same stylesheet.
- `main.js` updates the India clock and section navigation, swaps screenshots and opens a native dialog. Press Escape to close the preview. Without JavaScript, the gallery links open image files directly.
- `knots.js` projects three parametric curves onto a 2D canvas. Drag the figure or focus it and use the arrow keys to rotate. Space toggles rotation; the side buttons switch curves. Animation stops offscreen and starts paused with reduced motion enabled. `assets/trefoil.webp` is the static fallback.

## Assets

The Axiom mark and screenshots come from the Axiom project, using sample study data. The 1200 × 630 share card in `assets/og.png` uses the same trefoil as the homepage.

[Geist](assets/geist-LICENSE.txt) and [Geist Mono](assets/geist-mono-LICENSE.txt) are self-hosted Latin WOFF2 files from Fontsource, licensed under the SIL Open Font License 1.1.
