# kshv.dpdns.org

My personal portfolio — hand-written HTML, CSS and JavaScript, hosted free on GitHub Pages.

**Live:** https://kshv.dpdns.org/ (https://kshvvvv.github.io/ redirects here)

## What's here

| File | Purpose |
| --- | --- |
| `index.html` | Single-page site: hero, about, now, projects, connect |
| `styles.css` | Ink & undertone design system — monochrome chrome with deeper colour hints |
| `main.js` | Typing rotator, IST clock, cursor spotlight, scroll progress, line-mask and clip-path reveals, phone dashboard motion, nav spy |
| `404.html` | Custom not-found page |
| `assets/favicon.svg` | Monogram favicon |
| `assets/og.png` | 1200 × 630 social share card |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

## Design notes

- **Monochrome first.** Near-black `#0A0A0B`, bone white `#F2F2F0`, hairline borders. Colour only appears as low-opacity deep indigo, teal and plum light in the hero aurora and hover glows.
- **Type.** Geist and Geist Mono (Google Fonts) with system fallbacks — the same family Axiom uses.
- **No dependencies, no trackers.** One external request (fonts), zero third-party JavaScript.
- **Accessible by default.** Semantic landmarks, skip link, visible focus states, `prefers-reduced-motion` support, responsive down to small phones.
- **Quiet motion.** One-time hero entrance, line-mask text reveals, a clip-path project wipe and a dashboard that animates once on scroll-in. No libraries, and everything stays visible with JS disabled.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```powershell
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Pushes to `main` are published automatically by GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root). The custom domain `kshv.dpdns.org` is set via the `CNAME` file and Cloudflare DNS.
