import { STRINGS, TITLES, WILAYAS } from './i18n.js';
import { initCinema } from './cinema.js';
import { initReviews } from './reviews.js';

/* ───────────── store settings — edit here ───────────── */
const CONFIG = {
  // Prix de vente / prix barré en DZD — [À CONFIRMER]. Laissez null pour masquer le prix.
  price: null,
  compareAt: null,
  // URL qui reçoit la commande en POST JSON (Google Apps Script, YouCan, Zapier, votre API…).
  // Tant qu'elle est vide, le formulaire refuse d'envoyer et le dit clairement.
  orderEndpoint: '',
  // Numéro WhatsApp de la boutique (format international, ex. 213555123456) — [À CONFIRMER].
  // Affiche le bouton « envoyez votre avis sur WhatsApp » dans la section avis.
  whatsapp: '',
};
/* ────────────────────────────────────────────────────── */

const html = document.documentElement;
const SOURCE = {}; // Arabic strings captured from the DOM

function t(key, lang = html.lang) {
  return STRINGS[lang]?.[key] ?? SOURCE[key] ?? STRINGS.ar[key] ?? key;
}

function setLang(lang) {
  if (!['ar', 'fr', 'en'].includes(lang)) lang = 'ar';
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = TITLES[lang];
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const v = lang === 'ar' ? SOURCE[el.dataset.i18n] : STRINGS[lang][el.dataset.i18n];
    if (v != null) el.textContent = v;
  }
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  fillWilayas(lang);
  fillCommunes(lang);
  renderPrice(lang);
  try { localStorage.setItem('uvelea-lang', lang); } catch {}
  cinema?.setDir(html.dir);
}

/* ── price ── */
function formatDZD(v, lang) {
  const n = new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', { maximumFractionDigits: 0 }).format(v);
  return lang === 'ar' ? `${n} د.ج` : `${n} DA`;
}
function renderPrice(lang) {
  const has = typeof CONFIG.price === 'number';
  for (const box of document.querySelectorAll('[data-price]')) box.hidden = !has;
  for (const el of document.querySelectorAll('[data-price-now]')) el.textContent = has ? formatDZD(CONFIG.price, lang) : '';
  for (const el of document.querySelectorAll('[data-price-was]')) el.textContent = has && CONFIG.compareAt ? formatDZD(CONFIG.compareAt, lang) : '';
}

/* ── wilayas ── */
function fillWilayas(lang) {
  for (const sel of document.querySelectorAll('[data-wilayas]')) {
    const current = sel.value;
    sel.length = 1;
    sel.options[0].textContent = t('of.choose', lang);
    WILAYAS.forEach(([fr, ar], i) => {
      const code = String(i + 1).padStart(2, '0');
      sel.add(new Option(`${code} — ${lang === 'ar' ? ar : fr}`, `${code} ${fr}`));
    });
    sel.value = current;
  }
}

/* ── communes: 1,541 communes of the 58 wilayas, loaded on first need ── */
let communesData = null;
function loadCommunes() {
  communesData ??= fetch('assets/data/communes.json').then((r) => r.json()).catch(() => ({}));
  return communesData;
}
async function fillCommunes(lang = html.lang) {
  const wil = document.querySelector('[data-wilayas]');
  const sel = document.querySelector('[data-communes]');
  if (!wil || !sel) return;
  const code = wil.value.slice(0, 2);
  const current = sel.value;
  if (!code) {
    sel.length = 1;
    sel.options[0].textContent = t('of.communeFirst', lang);
    sel.disabled = true;
    return;
  }
  const data = await loadCommunes();
  const list = data[code] || [];
  sel.length = 1;
  sel.options[0].textContent = t('of.chooseCommune', lang);
  const label = ([fr, ar]) => (lang === 'ar' ? ar : fr);
  const sorted = [...list].sort((x, y) => label(x).localeCompare(label(y), lang === 'ar' ? 'ar' : 'fr'));
  for (const c of sorted) sel.add(new Option(label(c), c[0]));
  sel.disabled = false;
  if (list.some(([fr]) => fr === current)) sel.value = current;
}

/* ── order form ── */
function initForm() {
  const form = document.querySelector('[data-order-form]');
  if (!form) return;
  const qty = form.elements.quantity;
  // the commune list follows the wilaya; fetch the data as soon as the form is touched
  form.elements.wilaya.addEventListener('change', () => { form.elements.commune.value = ''; fillCommunes(); });
  form.addEventListener('focusin', loadCommunes, { once: true });
  form.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    qty.value = Math.min(10, Math.max(1, (+qty.value || 1) + +step.dataset.step));
  });
  const err = form.querySelector('[data-form-error]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const phone = form.elements.phone;
    phone.value = phone.value.replace(/[\s.-]/g, '');
    let ok = true;
    for (const el of form.querySelectorAll('input, select')) {
      const bad = !el.checkValidity();
      el.classList.toggle('invalid', bad);
      el.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { el.focus(); ok = false; }
    }
    if (!ok) { err.textContent = t('of.err'); err.hidden = false; return; }

    const data = Object.fromEntries(new FormData(form));
    const order = {
      ...data,
      quantity: +data.quantity,
      sku: 'UVL-EYE-001',
      product: 'UVELEA Eye',
      unitPrice: CONFIG.price,
      lang: html.lang,
      createdAt: new Date().toISOString(),
    };

    if (!CONFIG.orderEndpoint) {
      console.error('[UVELEA] CONFIG.orderEndpoint is empty — order not sent:', order);
      err.textContent = t('of.err.net');
      err.hidden = false;
      return;
    }
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    try {
      const res = await fetch(CONFIG.orderEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      if (!res.ok) throw new Error(res.status);
      form.classList.add('is-done');
      form.querySelector('[data-form-done]').hidden = false;
    } catch {
      err.textContent = t('of.err.net');
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}

/* ── scroll reveal for content sections (no library) ── */
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  html.classList.add('js-reveal');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

/* ── boot ── */
initReveal();
initReviews({ whatsapp: CONFIG.whatsapp, t });
for (const el of document.querySelectorAll('[data-i18n]')) SOURCE[el.dataset.i18n] ??= el.textContent;
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang));
document.querySelector('[data-year]').textContent = new Date().getFullYear();
initForm();

let cinema = null;
// language first, so the scroll engine measures the final layout
let saved = null;
try { saved = localStorage.getItem('uvelea-lang'); } catch {}
const urlLang = new URLSearchParams(location.search).get('lang');
setLang(urlLang || saved || 'ar');

// Three.js (≈700 KB) is only downloaded when a WebGL chapter comes near
const hasGL = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
})();
if (!hasGL) html.classList.add('no-webgl');
const glLoaders = hasGL ? {
  bars: () => import('./scene-bars.js').then((m) => m.createBarsScene),
  carousel: () => import('./scene-carousel.js').then((m) => m.createCarouselScene),
} : {};
cinema = initCinema({ glLoaders });
