// Customer reviews: read from assets/data/reviews.json, rendered as WhatsApp-style
// cards with an illustrated avatar (generated here, no photo, no credits).
// Only REAL reviews, sent by customers who agreed to have them published, go in
// that file. Each entry: { "name": "Amel B.", "wilaya": "Alger", "lang": "ar|dz|fr",
// "text": "…", "date": "2026-12-01" }. While the file is empty the section shows
// an invitation to send a review on WhatsApp.

const PALETTE = {
  bg: ['#F2DCD8', '#EFE3D6', '#E7D8EA', '#DCE8E2', '#F5E6CC', '#E2E6F2'],
  skin: ['#F3D2BC', '#E8B996', '#D49A74', '#B27650', '#8A5638', '#6B4128'],
  hair: ['#2B1E18', '#4A3022', '#6B4630', '#1C1614', '#8C5A3C'],
  scarf: ['#C98E8A', '#B9A08A', '#5C6E91', '#8A6E9E', '#3F5A55', '#C4A266', '#2F3E66'],
  top: ['#FFFCF8', '#2A2421', '#C41E3A', '#B08D6E', '#7A8C88', '#D9C7B8'],
};

function hash(str) {
  let h = 2166136261;
  for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = (arr, h, salt) => arr[(h >>> salt) % arr.length];

/* Flat, app-style illustrated portrait (bust). About a third wear a hijab. */
export function avatarSVG(seed) {
  const h = hash(seed || '?');
  const bg = pick(PALETTE.bg, h, 0);
  const skin = pick(PALETTE.skin, h, 3);
  const hair = pick(PALETTE.hair, h, 6);
  const scarf = pick(PALETTE.scarf, h, 9);
  const top = pick(PALETTE.top, h, 12);
  const style = (h >>> 15) % 6; // 0-1 hijab, 2 bun, 3 long, 4 curly, 5 bob
  const id = `a${h.toString(36)}`;
  const face = `<ellipse cx="40" cy="38" rx="13" ry="15" fill="${skin}"/>
    <path d="M34 41q1.2 1 2.4 0M43.6 41q1.2 1 2.4 0" stroke="#2A2421" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M37 47q3 2 6 0" stroke="#A0524E" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="33.5" cy="45" r="2" fill="#E89B91" opacity=".35"/><circle cx="46.5" cy="45" r="2" fill="#E89B91" opacity=".35"/>`;
  const body = `<path d="M14 80c2-14 13-21 26-21s24 7 26 21z" fill="${top}"/>
    <rect x="35" y="49" width="10" height="11" rx="4" fill="${skin}"/>`;
  let back = '', front = '';
  if (style <= 1) {
    back = `<path d="M22 46c0-14 8-24 18-24s18 10 18 24v8c0 8-8 14-18 14s-18-6-18-14z" fill="${scarf}"/>`;
    front = `<path d="M26 40c0-10 6-16 14-16s14 6 14 16c-3-6-8-9-14-9s-11 3-14 9z" fill="${scarf}"/>
      <path d="M22 54c4 10 10 14 18 14s14-4 18-14v8c-2 12-10 18-18 18s-16-6-18-18z" fill="${scarf}" opacity=".9"/>`;
  } else if (style === 2) {
    back = `<circle cx="40" cy="16" r="7" fill="${hair}"/>`;
    front = `<path d="M26 38c0-10 6-17 14-17s14 7 14 17c-2-5-6-9-14-10-8 1-12 5-14 10z" fill="${hair}"/>`;
  } else if (style === 3) {
    back = `<path d="M24 38c0-12 7-19 16-19s16 7 16 19v26H24z" fill="${hair}"/>`;
    front = `<path d="M26 39c0-11 6-18 14-18s14 7 14 18c-4-7-9-9-14-9s-10 2-14 9z" fill="${hair}"/>`;
  } else if (style === 4) {
    back = `<g fill="${hair}"><circle cx="28" cy="30" r="8"/><circle cx="40" cy="22" r="9"/><circle cx="52" cy="30" r="8"/><circle cx="26" cy="42" r="7"/><circle cx="54" cy="42" r="7"/><circle cx="27" cy="52" r="6"/><circle cx="53" cy="52" r="6"/></g>`;
    front = `<path d="M28 36c2-7 7-11 12-11s10 4 12 11c-4-3-8-4-12-4s-8 1-12 4z" fill="${hair}"/>`;
  } else {
    back = `<path d="M24 40c0-13 7-20 16-20s16 7 16 20v10H24z" fill="${hair}"/>`;
    front = `<path d="M25 40c1-11 7-17 15-17s14 6 15 17c-5-2-9-6-11-10-3 5-10 9-19 10z" fill="${hair}"/>`;
  }
  return `<svg viewBox="0 0 80 80" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${id}"><circle cx="40" cy="40" r="40"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect width="80" height="80" fill="${bg}"/>${back}${body}${face}${front}</g></svg>`;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function initReviews({ whatsapp = '', t }) {
  const root = document.querySelector('[data-reviews]');
  if (!root) return;
  let list = [];
  try {
    const res = await fetch('assets/data/reviews.json', { cache: 'no-cache' });
    if (res.ok) list = await res.json();
  } catch {}
  list = Array.isArray(list) ? list.filter((r) => r && r.text && r.name) : [];

  const cta = root.querySelector('[data-review-cta]');
  if (cta) {
    if (whatsapp) {
      cta.href = `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('UVELEA Eye — ')}`;
      cta.hidden = false;
    } else cta.hidden = true;
  }

  const empty = root.querySelector('[data-review-empty]');
  const grid = root.querySelector('[data-review-grid]');
  if (!list.length) { empty.hidden = false; grid.hidden = true; return; }
  empty.hidden = true;
  grid.hidden = false;
  grid.innerHTML = list.map((r) => {
    const rtl = r.lang === 'fr' ? 'ltr' : 'rtl';
    return `<li class="rv">
      <div class="rv__head">
        <span class="rv__avatar">${avatarSVG(r.name + (r.wilaya || ''))}</span>
        <span class="rv__who"><b>${esc(r.name)}</b><small>${esc(r.wilaya || '')}</small></span>
        <span class="rv__wa" aria-hidden="true"></span>
      </div>
      <p class="rv__bubble" dir="${rtl}" lang="${r.lang === 'fr' ? 'fr' : 'ar'}">${esc(r.text)}</p>
      ${r.date ? `<time class="rv__date" datetime="${esc(r.date)}">${esc(r.date)}</time>` : ''}
    </li>`;
  }).join('');
  root.querySelector('[data-review-count]')?.replaceChildren(document.createTextNode(String(list.length)));
}
