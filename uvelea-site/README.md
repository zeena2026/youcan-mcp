# uvelea.com — UVELEA Eye

A static site with no build step. Upload this folder to any static host (Netlify, Vercel, Cloudflare Pages, OVH…).

```
index.html                 home: cinematic scroll + product page + COD order form
assets/css/site.css        design tokens from the fiche produit (§9), light/dark
assets/js/main.js          CONFIG (price, order endpoint), language switch, form
assets/js/cinema.js        the scroll engine: one requestAnimationFrame loop
assets/js/scene-bars.js    Three.js scene A: floating-bar reveal (patch + 3 levels)
assets/js/scene-carousel.js Three.js scene B: packaging carousel
assets/js/gl-common.js     the patch, case and Type-C cable built in Three.js
assets/js/i18n.js          FR / EN strings + 58 wilayas (Arabic is in index.html)
assets/video/              3 scroll-scrub videos (desktop 16:9 + mobile 9:16)
assets/vendor/             three.js r170 (MIT), served locally
scripts/build-videos.sh    rebuilds the videos from the Magnific stills
```

## How the home page works
- **3 videos scrubbed by scroll**: each chapter is tall (`--len`). In the rAF loop, `scrollY → progress → video.currentTime`, and the videos never play. Every video is fetched as a Blob and encoded all-intra (`-g 1`), so every frame is a keyframe and seeking is instant in both directions. The rAF loop checks the duration (5–10 s) and writes it to `window.UVELEA_CINEMA.durations`.
- **Handoff to WebGL**: chapters overlap by 140vh, and each new pinned stage crossfades over the last frame of the one before. You get video → video → video → Three.js (`MeshStandardMaterial`, floating level bars) → Three.js (carousel).
- **Pinning**: only CSS `position: sticky` (`.stage` and every `.beat`). No GSAP, no ScrollTrigger, no animation library.

## Before going live
1. `CONFIG.price` / `CONFIG.compareAt` in `assets/js/main.js` (DZD). While the price is `null`, it stays hidden.
2. `CONFIG.orderEndpoint`: the URL that receives the order as POST JSON. While it is empty, the form shows an error and sends nothing.
3. Still to confirm with the supplier (left off the site on purpose): auto-off timer length, delivery time, warranty, box contents (manual).
4. Customer reviews: the section has an empty state. Add only real reviews.
5. Replace the AI images and videos with real photos and footage of the engraved product once samples arrive, then run
   `scripts/build-videos.sh <folder-with-s1..s6.png-and-05-detail.png> assets/video`.

Local preview: `python3 -m http.server` then http://localhost:8000 (`?lang=fr` / `?lang=en`).
