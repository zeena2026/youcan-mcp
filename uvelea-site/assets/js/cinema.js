// Scroll engine for the cinematic home page.
// · One requestAnimationFrame loop, no animation library, no ScrollTrigger.
// · Pinning is plain CSS `position: sticky` (.stage and .beat). This file only
//   reads scroll position and writes video.currentTime + a few CSS variables.
// · Three paused <video> elements are scrubbed: scrollY → progress → currentTime.
// · WebGL chapters receive the same progress and render on demand.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MIN_DURATION = 5;
const MAX_DURATION = 10;
const CROSSFADE_VH = 0.4; // stage of chapter n+1 fades in over chapter n's last frame

export function initCinema({ glFactories = {} } = {}) {
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cinemaEl = document.querySelector('.cinema');
  const topbar = document.querySelector('.topbar');
  const floatbar = document.querySelector('[data-floatbar]');
  const orderEl = document.getElementById('commander');

  const chapters = [...document.querySelectorAll('.cinema .chapter')].map((el, index) => ({
    el, index,
    stage: el.querySelector('.stage'),
    video: el.querySelector('video'),
    canvas: el.querySelector('canvas.gl'),
    glKind: el.dataset.gl || null,
    gl: null,
    beats: [...el.querySelectorAll('.beat')],
    top: 0, height: 0, progress: 0, visible: index === 0,
    // video state
    duration: 0, confirmed: false, current: 0, srcKind: null,
  }));

  /* ── measure (layout reads happen only here and on resize) ── */
  let vh = innerHeight;
  let cinemaBottom = 0;
  let lightFrom = 0;
  function measure() {
    vh = innerHeight;
    for (const c of chapters) {
      const r = c.el.getBoundingClientRect();
      c.top = r.top + scrollY;
      c.height = c.el.offsetHeight;
    }
    const cr = cinemaEl.getBoundingClientRect();
    cinemaBottom = cr.bottom + scrollY;
    // the header turns light as soon as the warm WebGL studio has faded in
    const firstGl = chapters.find((c) => c.glKind || c.el.dataset.gl);
    lightFrom = firstGl ? firstGl.top + vh * CROSSFADE_VH : cinemaBottom;
    for (const c of chapters) c.gl?.resize();
    for (const c of chapters) for (const b of c.beats) b._top = parseFloat(getComputedStyle(b).top) || vh * 0.3;
  }

  /* ── video loading: whole file as a Blob so every seek is local ── */
  async function loadVideo(c) {
    const kind = portrait.matches ? 'mobile' : 'desktop';
    if (c.srcKind === kind) return;
    c.srcKind = kind;
    const url = c.video.dataset[kind];
    c.video.poster = url.replace(/\.mp4$/, '.jpg');
    c.confirmed = false;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      if (c.srcKind !== kind) return; // orientation changed meanwhile
      if (c.video.src.startsWith('blob:')) URL.revokeObjectURL(c.video.src);
      c.video.src = URL.createObjectURL(blob);
    } catch {
      c.video.src = url; // fall back to a streamed source
    }
    c.video.load();
  }

  for (const c of chapters) {
    if (!c.video) continue;
    c.video.pause();
    c.video.addEventListener('loadedmetadata', () => { c.duration = c.video.duration; });
    // iOS Safari only paints a seeked frame after the element has "played" once
    c.video.addEventListener('loadeddata', () => {
      const p = c.video.play();
      if (p) p.then(() => c.video.pause()).catch(() => {});
    }, { once: true });
  }

  // chapter 1 first, then the others in order
  (async () => {
    for (const c of chapters) if (c.video) await loadVideo(c);
  })();
  portrait.addEventListener('change', () => {
    for (const c of chapters) if (c.video) loadVideo(c);
    measure();
  });

  /* ── WebGL chapters: created lazily, rendered only while on screen ── */
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const c = chapters.find((x) => x.el === e.target);
      c.visible = e.isIntersecting;
      if (c.visible && c.glKind && !c.gl && glFactories[c.glKind]) {
        try {
          c.gl = glFactories[c.glKind](c.canvas, { dir: document.documentElement.dir });
          c.gl.resize();
        } catch (err) {
          console.warn('[UVELEA] WebGL unavailable, showing still image', err);
          document.documentElement.classList.add('no-webgl');
          c.glKind = null;
        }
      }
    }
  }, { rootMargin: '50% 0px' });
  chapters.forEach((c) => io.observe(c.el));

  /* ── the single rAF loop ── */
  const durations = {};
  window.UVELEA_CINEMA = { durations, chapters };

  function frame(now) {
    const y = scrollY;

    for (const c of chapters) {
      if (!c.visible) continue;
      // a chapter followed by another one finishes its video just before the
      // next stage starts fading in over it
      const hasNext = c.index < chapters.length - 1;
      const span = Math.max(1, c.height - vh * (hasNext ? 1 + CROSSFADE_VH : 1));
      c.progress = clamp((y - c.top) / span);

      // crossfade: every chapter after the first fades in over the previous last frame
      if (c.index > 0) {
        const into = (y - c.top) / (vh * CROSSFADE_VH);
        c.stage.style.setProperty('--stage-o', clamp(into).toFixed(3));
      }

      // sticky text beats: opacity from their own on-screen position
      for (const b of c.beats) {
        const r = b.getBoundingClientRect();
        const track = b.parentElement.getBoundingClientRect();
        // fade in over the last 30vh before the beat reaches its sticky line, so it
        // only appears once the previous caption has fully faded out
        const fadeIn = clamp((b._top + vh * 0.3 - r.top) / (vh * 0.3));
        const fadeOut = clamp((track.bottom - r.bottom) / (vh * 0.3));
        const o = Math.min(fadeIn, fadeOut);
        b.style.setProperty('--o', o.toFixed(3));
        b._o = o;
      }

      if (c.video) scrub(c);
      if (c.gl) c.gl.render(c.progress, now / 1000, reduced.matches, c.beats.map((b) => b._o || 0));
    }

    // header + floating bar state
    topbar.classList.toggle('is-light', y + 64 > lightFrom);
    if (floatbar) {
      const orderTop = orderEl.getBoundingClientRect().top;
      floatbar.classList.toggle('is-on', y > cinemaBottom - vh * 0.5 && orderTop > vh * 0.6);
    }

    requestAnimationFrame(frame);
  }

  function scrub(c) {
    const v = c.video;
    if (v.readyState < 1 || !c.duration) return;

    // duration check, confirmed from inside the rAF loop
    if (!c.confirmed) {
      c.confirmed = true;
      durations[`chapter${c.index + 1}`] = +c.duration.toFixed(3);
      if (c.duration < MIN_DURATION || c.duration > MAX_DURATION) {
        console.warn(`[UVELEA] chapter ${c.index + 1} video is ${c.duration}s — expected ${MIN_DURATION}–${MAX_DURATION}s`);
      }
    }

    const target = c.progress * (c.duration - 0.05);
    // light smoothing so wheel steps don't look stepped; snaps when close
    c.current += (target - c.current) * 0.22;
    if (Math.abs(target - c.current) < 0.002) c.current = target;

    // never queue seeks: wait for the previous one to land
    if (!v.seeking && Math.abs(v.currentTime - c.current) > 1 / 60) {
      if (!v.paused) v.pause();
      v.currentTime = c.current;
    }
  }

  measure();
  addEventListener('resize', measure);
  // fonts / images can shift layout after load
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);
  requestAnimationFrame(frame);

  return {
    setDir(dir) { for (const c of chapters) c.gl?.setDir?.(dir); },
  };
}
