#!/usr/bin/env node
// Builds the UVELEA Journal from scripts/blog-content.mjs:
//   blog/index.html, blog/<slug>.html (static pages, good for search engines)
//   and the "Journal" block on the home page (between <!-- JOURNAL:START/END -->).
// Every page carries the 3 languages; html[lang] shows the right one.
// Usage: node scripts/build-blog.mjs
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLES, UI } from './blog-content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['ar', 'fr', 'en'];
const SITE = 'https://uvelea.com';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dirOf = (l) => (l === 'ar' ? 'rtl' : 'ltr');
const per = (fn) => LANGS.map((l) => `<div data-l="${l}" lang="${l}" dir="${dirOf(l)}">${fn(l)}</div>`).join('');
const inline = (fn) => LANGS.map((l) => `<span data-l="${l}" lang="${l}">${fn(l)}</span>`).join('');
const fmtDate = (d, l) => new Date(d).toLocaleDateString(l === 'ar' ? 'ar-DZ' : l === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const head = ({ title, description, canonical, base, extra = '' }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#F7F1EA">
  <link rel="canonical" href="${canonical}">
  <meta property="og:site_name" content="UVELEA">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23131316'/%3E%3Ccircle cx='16' cy='16' r='5' fill='%23E5485F'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Jost:wght@300;400;500&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${base}assets/css/site.css">
  <script>
    // language before first paint: ?lang= → saved choice → Arabic
    (function () {
      var l = new URLSearchParams(location.search).get('lang');
      try { l = l || localStorage.getItem('uvelea-lang'); } catch (e) {}
      if (['ar', 'fr', 'en'].indexOf(l) < 0) l = 'ar';
      document.documentElement.lang = l;
      document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    })();
  </script>
${extra}</head>`;

const topbar = (base) => `
  <header class="topbar is-light">
    <a class="logo" href="${base}index.html" aria-label="UVELEA">UVELEA</a>
    <nav class="lang" aria-label="Language">
      <button type="button" data-lang="ar" lang="ar">ع</button>
      <button type="button" data-lang="fr" lang="fr">FR</button>
      <button type="button" data-lang="en" lang="en">EN</button>
    </nav>
    <a class="btn btn--glow btn--sm" href="${base}index.html#commander">${inline((l) => UI[l].order)}</a>
  </header>`;

const footer = `
  <footer class="foot">
    <div class="wrap foot__inner">
      <span class="foot__logo">UVELEA</span>
      <p class="foot__note">${inline((l) => ({ ar: 'منتج للعناية والاسترخاء، ليس جهازاً طبياً.', fr: 'Produit de soin et de détente, ce n’est pas un dispositif médical.', en: 'A care and relaxation product, not a medical device.' }[l]))}</p>
    </div>
  </footer>
  <script>
    // language switch on journal pages (same storage key as the home page)
    (function () {
      var h = document.documentElement;
      function set(l) {
        h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr';
        document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
        document.querySelectorAll('a[data-keep-lang]').forEach(function (a) { var u = new URL(a.href, location.href); u.searchParams.set('lang', l); a.href = u.pathname.split('/').pop() + u.search + u.hash; });
        try { localStorage.setItem('uvelea-lang', l); } catch (e) {}
      }
      document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.lang); }); });
      set(h.lang);
    })();
  </script>`;

const card = (a, base, big = false) => `
      <li class="jr-card${big ? ' jr-card--big' : ''}" data-reveal>
        <a href="${base}${a.slug}.html">
          <figure class="frame jr-card__img"><img src="${base === '' ? '../' : ''}assets/img/${a.image}" alt="" loading="lazy" decoding="async" width="1600" height="1067"></figure>
          <div class="jr-card__body">
            <p class="eyebrow">${inline((l) => `${a.minutes} ${UI[l].min}`)}</p>
            <h3 class="jr-card__title">${inline((l) => esc(a[l].title))}</h3>
            <p class="jr-card__ex">${inline((l) => esc(a[l].excerpt))}</p>
            <span class="jr-card__more">${inline((l) => UI[l].read)} <span aria-hidden="true" class="jr-arrow">→</span></span>
          </div>
        </a>
      </li>`;

/* ── home block ── */
const homeBlock = `<!-- JOURNAL:START (generated by scripts/build-blog.mjs) -->
    <section class="journal" id="journal">
      <div class="wrap">
        <header class="sec-head center" data-reveal>
          <p class="eyebrow">UVELEA</p>
          <h2 class="h2 h2--xl">${inline((l) => UI[l].journal)}</h2>
          <p class="lead">${inline((l) => UI[l].journalSub)}</p>
        </header>
        <ul class="jr-grid">${ARTICLES.map((a, i) => card(a, 'blog/', i === 0).replace('src="assets/', 'src="assets/')).join('')}
        </ul>
      </div>
    </section>
    <!-- JOURNAL:END -->`;
const indexPath = join(root, 'index.html');
let home = readFileSync(indexPath, 'utf8');
if (home.includes('<!-- JOURNAL:START')) {
  home = home.replace(/<!-- JOURNAL:START[\s\S]*?<!-- JOURNAL:END -->/, homeBlock);
} else {
  home = home.replace('    <section class="faq">', `    ${homeBlock}\n\n    <section class="faq">`);
}
writeFileSync(indexPath, home);

/* ── blog pages ── */
mkdirSync(join(root, 'blog'), { recursive: true });

const listPage = `${head({
  title: 'مجلة UVELEA — نصائح لراحة العينين | Le Journal UVELEA',
  description: 'Conseils simples pour le confort des yeux, le contour des yeux et les rituels de détente. نصائح بسيطة لراحة العينين وطقوس العناية.',
  canonical: `${SITE}/blog/`, base: '../',
})}
<body>
  ${topbar('../')}
  <main class="jr-page">
    <section class="journal">
      <div class="wrap">
        <header class="sec-head center">
          <p class="eyebrow">UVELEA</p>
          <h1 class="h2 h2--xl">${inline((l) => UI[l].journal)}</h1>
          <p class="lead">${inline((l) => UI[l].journalSub)}</p>
        </header>
        <ul class="jr-grid">${ARTICLES.map((a, i) => card(a, '', i === 0)).join('')}
        </ul>
      </div>
    </section>
  </main>
  ${footer}
</body>
</html>
`;
writeFileSync(join(root, 'blog/index.html'), listPage);

for (const a of ARTICLES) {
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: a.fr.title, inLanguage: ['ar', 'fr', 'en'], datePublished: a.date,
    image: `${SITE}/assets/img/${a.image}`, author: { '@type': 'Organization', name: 'UVELEA' },
    publisher: { '@type': 'Organization', name: 'UVELEA' }, mainEntityOfPage: `${SITE}/blog/${a.slug}.html`,
  };
  const body = (l) => {
    const t = a[l];
    return `
        <p class="eyebrow">${fmtDate(a.date, l)} · ${a.minutes} ${UI[l].min}</p>
        <h1 class="jr-title">${esc(t.title)}</h1>
        <p class="lead">${esc(t.excerpt)}</p>
        ${t.sections.map((s) => `
        <h2 class="jr-h">${esc(s.h)}</h2>
        ${(s.p || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${s.list ? `<ul class="jr-list">${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>` : ''}`).join('')}
        <aside class="jr-note"><b>${UI[l].note}</b> ${esc(t.note)}</aside>`;
  };
  const others = ARTICLES.filter((o) => o.slug !== a.slug).slice(0, 2);
  const page = `${head({
    title: `${a.ar.title} | ${a.fr.title}`,
    description: `${a.fr.excerpt} ${a.ar.excerpt}`,
    canonical: `${SITE}/blog/${a.slug}.html`, base: '../',
    extra: `  <meta property="og:type" content="article">\n  <meta property="og:image" content="${SITE}/assets/img/${a.image}">\n  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n`,
  })}
<body>
  ${topbar('../')}
  <main class="jr-page">
    <article class="jr-article">
      <div class="wrap jr-article__head">
        <a class="jr-back" href="index.html" data-keep-lang>${inline((l) => `${l === 'ar' ? '→' : '←'} ${UI[l].back}`)}</a>
      </div>
      <figure class="frame jr-hero"><img src="../assets/img/${a.image}" alt="" width="1600" height="1067" fetchpriority="high"></figure>
      <div class="wrap narrow jr-body">${per(body)}
      </div>
      <div class="wrap narrow">
        <div class="jr-cta">
          <h2 class="h3">${inline((l) => UI[l].cta)}</h2>
          <p>${inline((l) => UI[l].ctaP)}</p>
          <a class="btn btn--glow" href="../index.html#commander" data-keep-lang>${inline((l) => UI[l].order)}</a>
        </div>
      </div>
    </article>
    <section class="journal journal--more">
      <div class="wrap">
        <ul class="jr-grid jr-grid--two">${others.map((o) => card(o, '')).join('')}
        </ul>
      </div>
    </section>
  </main>
  ${footer}
</body>
</html>
`;
  writeFileSync(join(root, `blog/${a.slug}.html`), page);
}
console.log(`Journal: ${ARTICLES.length} articles + index, home block updated.`);
