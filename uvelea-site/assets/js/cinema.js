// Scroll engine for the cinematic home page.
// · One requestAnimationFrame loop, no animation library, no ScrollTrigger.
// · Pinning is plain CSS `position: sticky` (.stage and .beat). This file only
//   reads scrollY and writes video.currentTime + a few CSS variables.
// · Paused <video> elements are scrubbed: scrollY → progress → currentTime.
// · WebGL chapters receive the same progress and render while on screen.
//
// Performance rules followed here:
// · No layout reads in the frame loop: every position is measured once (load,
//   resize) and the sticky maths is done in JS, so a frame never forces layout.
// · Styles and classes are only written when their value changes.
// · Videos are fetched one at a time, just ahead of where the visitor is.
// · Three.js is only downloaded when a WebGL chapter comes near.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MIN_DURATION = 5;
const MAX_DURATION = 10;
const CROSSFADE_VH = 0.4; // stage of chapter n+1 fades in over chapter n's last frame

export function initCinema({ glLoaders = {} } = {}) {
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
    gl: null, glLoading: false,
    beats: [...el.querySelectorAll('.beat')].map((node) => ({ node, o: 0, oStr: '', top: 0, h: 0, trackTop: 0, trackBottom: 0 })),
    top: 0, height: 0, progress: 0, visible: index === 0, near: index === 0,
    stageOStr: '',
    // video state
    duration: 0, confirmed: false, current: 0, srcKind: null, queued: false,
  }));

  /* ── measure: the only place that reads layout ── */
  let vh = innerHeight;
  let cinemaBottom = 0;
  let lightFrom = 0;
  let orderTop = Infinity;
  let orderBottom = Infinity;
  function measure() {
    vh = innerHeight;
    const sy = scrollY;
    for (const c of chapters) {
      const r = c.el.getBoundingClientRect();
      c.top = r.top + sy;
      c.height = c.el.offsetHeight;
      for (const b of c.beats) {
        const track = b.node.parentElement.getBoundingClientRect();
        b.trackTop = track.top + sy;
        b.trackBottom = track.bottom + sy;
        b.h = b.node.offsetHeight;
        b.top = parseFloat(getComputedStyle(b.node).top) || vh * 0.3; // sticky line
      }
    }
    cinemaBottom = cinemaEl.getBoundingClientRect().bottom + sy;
    // the header turns light as soon as the warm WebGL studio has faded in
    const firstGl = chapters.find((c) => c.el.dataset.gl || c.el.classList.contains('chapter--light'));
    lightFrom = firstGl ? firstGl.top + vh * CROSSFADE_VH : cinemaBottom;
    const orr = orderEl?.getBoundingClientRect();
    orderTop = orr ? orr.top + sy : Infinity;
    orderBottom = orr ? orr.bottom + sy : Infinity;
    for (const c of chapters) c.gl?.resize();
    dirty = true;
  }

  /* ── video loading: one file at a time, whole file as a Blob so seeks are local ── */
  const queue = [];
  let loadingNow = false;
  function want(c) {
    if (!c.video || c.queued) return;
    c.queued = true;
    queue.push(c);
    queue.sort((a, b) => a.index - b.index);
    pump();
  }
  async function pump() {
    if (loadingNow || !queue.length) return;
    loadingNow = true;
    const c = queue.shift();
    await loadVideo(c);
    loadingNow = false;
    pump();
  }
  async function loadVideo(c) {
    const kind = portrait.matches ? 'mobile' : 'desktop';
    if (c.srcKind === kind) return;
    c.srcKind = kind;
    const url = c.video.dataset[kind];
    c.video.poster = url.replace(/\.mp4$/, '.jpg');
    c.confirmed = false;
    try {
      const res = await fetch(url, { priority: c.index === 0 ? 'high' : 'low' });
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
    // first poster right away so the hero is never blank
    c.video.poster = c.video.dataset[portrait.matches ? 'mobile' : 'desktop'].replace(/\.mp4$/, '.jpg');
    c.video.addEventListener('loadedmetadata', () => { c.duration = c.video.duration; dirty = true; });
    // iOS Safari only paints a seeked frame after the element has "played" once
    c.video.addEventListener('loadeddata', () => {
      const p = c.video.play();
      if (p) p.then(() => c.video.pause()).catch(() => {});
    }, { once: true });
  }
  want(chapters[0]);
  portrait.addEventListener('change', () => {
    for (const c of chapters) if (c.video && c.srcKind) { c.queued = false; want(c); }
    measure();
  });

  /* ── visibility: what to render, what to fetch next ── */
  function ensureGl(c) {
    if (!c.glKind || c.gl || c.glLoading || !glLoaders[c.glKind]) return;
    c.glLoading = true;
    glLoaders[c.glKind]()
      .then((factory) => {
        c.gl = factory(c.canvas, { dir: document.documentElement.dir });
        c.gl.resize();
        dirty = true;
      })
      .catch((err) => {
        console.warn('[UVELEA] WebGL unavailable, showing still image', err);
        document.documentElement.classList.add('no-webgl');
        c.glKind = null;
      });
  }
  // on screen (render) …
  const ioVisible = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const c = chapters.find((x) => x.el === e.target);
      c.visible = e.isIntersecting;
      dirty = true;
    }
  });
  // … and coming up within ~1.5 screens (prefetch video / Three.js)
  const ioNear = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const c = chapters.find((x) => x.el === e.target);
      if (c.video) want(c);
      if (c.glKind) ensureGl(c);
      // keep one chapter of video ahead
      const next = chapters[c.index + 1];
      if (next?.video) want(next);
    }
  }, { rootMargin: '150% 0px' });
  chapters.forEach((c) => { ioVisible.observe(c.el); ioNear.observe(c.el); });

  /* ── the single rAF loop ── */
  const durations = {};
  window.UVELEA_CINEMA = { durations, chapters };
  let lastY = -1;
  let lastT = 0;
  let dirty = true;
  let topLight = null;
  let floatOn = null;

  function setVar(el, name, str, holder, key) {
    if (holder[key] === str) return;
    holder[key] = str;
    el.style.setProperty(name, str);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (lastT || now)) / 1000);
    lastT = now;
    const y = scrollY;
    const moved = y !== lastY;
    lastY = y;

    for (const c of chapters) {
      if (!c.visible) continue;
      const animating = c.gl || (c.video && Math.abs(c.current - c.progress * (c.duration - 0.05)) > 0.002);
      if (!moved && !dirty && !animating) continue;

      // a chapter followed by another one finishes its video just before the
      // next stage starts fading in over it
      const hasNext = c.index < chapters.length - 1;
      const span = Math.max(1, c.height - vh * (hasNext ? 1 + CROSSFADE_VH : 1));
      c.progress = clamp((y - c.top) / span);

      // crossfade: every chapter after the first fades in over the previous last frame
      if (c.index > 0) setVar(c.stage, '--stage-o', clamp((y - c.top) / (vh * CROSSFADE_VH)).toFixed(3), c, 'stageOStr');

      // sticky caption maths done in JS (no getBoundingClientRect per frame)
      for (const b of c.beats) {
        const trackTopVp = b.trackTop - y;
        const trackBottomVp = b.trackBottom - y;
        const top = Math.min(Math.max(trackTopVp, b.top), trackBottomVp - b.h);
        // fade in over the last 30vh before the caption reaches its sticky line,
        // fade out over the last 30vh before its track ends
        // fade-in starts exactly when the previous caption has finished leaving
        // (its track ends where this one begins), so two captions never overlap
        const d = Math.max(Math.min(b.h, vh * 0.3), vh * 0.15);
        const fadeIn = clamp((b.top + d - vh * 0.05 - top) / (d - vh * 0.05));
        const fadeOut = clamp((trackBottomVp - (top + b.h)) / (vh * 0.3));
        b.o = Math.min(fadeIn, fadeOut);
        setVar(b.node, '--o', b.o.toFixed(3), b, 'oStr');
      }

      if (c.video) scrub(c, dt);
      if (c.gl) c.gl.render(c.progress, now / 1000, reduced.matches, c.beats.map((b) => b.o));
    }
    dirty = false;

    // header + floating bar: class changes only when the state flips
    const light = y + 64 > lightFrom;
    if (light !== topLight) { topLight = light; topbar.classList.toggle('is-light', light); }
    if (floatbar) {
      // visible from the end of the first scene, hidden while the form is on screen
      const formOnScreen = orderTop - y < vh * 0.75 && orderBottom - y > vh * 0.25;
      const on = y > vh * 0.9 && !formOnScreen;
      if (on !== floatOn) { floatOn = on; floatbar.classList.toggle('is-on', on); }
    }
  }

  function scrub(c, dt) {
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
    // frame-rate independent smoothing so wheel steps glide; snaps when close
    c.current += (target - c.current) * (1 - Math.exp(-dt * 14));
    if (Math.abs(target - c.current) < 0.002) c.current = target;

    // never queue seeks: wait for the previous one to land
    if (!v.seeking && Math.abs(v.currentTime - c.current) > 1 / 60) {
      if (!v.paused) v.pause();
      v.currentTime = c.current;
    }
  }

  measure();
  let resizeRaf = 0;
  const remeasure = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(measure); };
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure); // fonts / images can shift layout after load
  document.fonts?.ready.then(remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  requestAnimationFrame(frame);

  return {
    setDir(dir) { for (const c of chapters) c.gl?.setDir?.(dir); dirty = true; },
    remeasure,
  };
}
