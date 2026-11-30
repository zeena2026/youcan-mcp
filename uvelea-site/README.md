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
assets/video/              5 scroll-scrub film clips film1..5 (desktop 16:9 + mobile 9:16)
assets/vendor/             three.js r170 (MIT), served locally
scripts/build-videos.sh    (old) builds Ken Burns clips from stills, no longer used on the home page
```

## How the home page works
- **The film**: one continuous pull-back in 5 clips of 8 s (Magnific / Seedance 2.5): cells under the eye → red light and vibration on the skin → the patches on the face → the light switches off and she opens her eyes → her evening bedroom → the UVELEA case. Each clip was generated from the last frame of the one before, so the cuts are invisible.
- **Videos scrubbed by scroll**: each chapter is tall (`--len`). In the rAF loop, `scrollY → progress → video.currentTime`, and the videos never play. Every video is fetched as a Blob and encoded all-intra (`-g 1`), so every frame is a keyframe and seeking is instant in both directions. The rAF loop checks the duration (5–10 s) and writes it to `window.UVELEA_CINEMA.durations`.
- **Handoff to WebGL**: chapters overlap by 140vh, and each new pinned stage crossfades over the last frame of the one before. You get video → video → video → Three.js (`MeshStandardMaterial`, floating level bars) → Three.js (carousel).
- **Pinning**: only CSS `position: sticky` (`.stage` and every `.beat`). No GSAP, no ScrollTrigger, no animation library.

## Before going live
1. `CONFIG.price` / `CONFIG.compareAt` in `assets/js/main.js` (DZD). While the price is `null`, it stays hidden.
2. `CONFIG.orderEndpoint`: the URL that receives the order as POST JSON. While it is empty, the form shows an error and sends nothing.
3. Still to confirm with the supplier (left off the site on purpose): auto-off timer length, delivery time, warranty, box contents (manual).
4. Customer reviews: the section has an empty state. Add only real reviews.
5. Replace the AI images and videos with real footage once samples arrive. To re-encode a clip for scrubbing (every frame a keyframe):
   `ffmpeg -i in.mp4 -t 8 -an -vf scale=1280:720 -c:v libx264 -g 1 -crf 26 -preset slow -movflags +faststart assets/video/filmN-desktop.mp4`
   (mobile: `scale=540:960`, file `filmN-mobile.mp4`).

Local preview: `python3 -m http.server` then http://localhost:8000 (`?lang=fr` / `?lang=en`).
