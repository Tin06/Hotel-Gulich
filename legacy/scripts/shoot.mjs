// Visual + a11y verification harness.
// Drives the local dev server with the system Chrome/Edge and writes screenshots
// plus a machine-checkable report to the directory given by OUT (default ./.shots).
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
];
const exe = CANDIDATES.find(p => existsSync(p));
if (!exe) { console.error('no chrome/edge found'); process.exit(1); }

const OUT = process.env.OUT || '.shots';
const URL_BASE = process.env.URL_BASE || 'http://localhost:4321/index.html';
await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'shell',
  args: ['--hide-scrollbars', '--force-device-scale-factor=1']
});

const report = { console: [], failed: [], checks: {} };
async function safe(page, fn){ try { return await page.evaluate(fn); } catch (e) { return { ERROR: String(e.message || e) }; } }

async function shoot(name, { width, height, scheme = 'dark', lang = 'en', full = false, reduce = false, at = null }) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') report.console.push(`${name}: ${m.text()}`); });
  page.on('pageerror', e => report.console.push(`${name} PAGEERROR: ${e.message}`));
  page.on('requestfailed', r => report.failed.push(`${name}: ${r.url()} ${r.failure()?.errorText}`));
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: scheme },
    { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }
  ]);
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(`${URL_BASE}?lang=${lang}`, { waitUntil: 'networkidle0', timeout: 45000 });
  await page.waitForFunction(() => document.readyState === 'complete');
  await page.evaluate(async () => { await document.fonts.ready; return true; });
  if (at) {
    await page.evaluate(sel => {
      const el = document.querySelector(sel);
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
    }, at);
  }
  // let reveal observers settle
  await new Promise(r => setTimeout(r, 700));
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  return page;
}

// --- geometry + contrast probes on the desktop dark view -----------------------
const page = await shoot('01-hero-desktop-dark', { width: 1440, height: 900 });

report.checks.geometry = await safe(page, () => {
  const lum = c => {
    const [r, g, b] = c.match(/[0-9.]+/g).slice(0, 3).map(Number).map(v => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]; return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };
  const bgOf = el => {
    let n = el;
    while (n) { const c = getComputedStyle(n).backgroundColor; if (c && !/rgba?\(0, 0, 0, 0\)/.test(c)) return c; n = n.parentElement; }
    return 'rgb(255,255,255)';
  };
  const rect = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().toJSON() : null; };

  const heroBottom = document.querySelector('.hero__cta').getBoundingClientRect().bottom;
  const navRect = document.querySelector('#nav').getBoundingClientRect();
  const navLinks = document.querySelector('.nav__links').getBoundingClientRect();

  const ctas = [...document.querySelectorAll('.btn')].map(b => {
    const cs = getComputedStyle(b), r = b.getBoundingClientRect();
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const inner = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    return {
      label: b.textContent.trim(), lines: Math.round(inner / lh),
      contrast: ratio(cs.color, bgOf(b)), w: Math.round(r.width), h: Math.round(r.height)
    };
  });

  const bodyText = ratio(getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor);
  const muted = ratio(getComputedStyle(document.querySelector('.lead')).color, bgOf(document.querySelector('.lead')));
  const fieldLbl = ratio(getComputedStyle(document.querySelector('.lbl')).color, bgOf(document.querySelector('.lbl')));
  const placeholder = ratio(getComputedStyle(document.querySelector('#valIn')).color, bgOf(document.querySelector('#valIn')));

  return {
    viewport: { w: innerWidth, h: innerHeight },
    heroCtaBottom: Math.round(heroBottom),
    heroFitsViewport: heroBottom <= innerHeight,
    heroH1Lines: document.querySelectorAll('.hero h1 .ln').length,
    navHeight: Math.round(navRect.height),
    navLinksOneLine: navLinks.height < 40,
    docScrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ctas,
    contrast: { bodyText, muted, fieldLbl, placeholder },
    bento: [...document.querySelectorAll('.bento .cell')].length,
    bentoImages: [...document.querySelectorAll('.bento .cell img')].length,
    rooms: document.querySelectorAll('.room').length,
    photosPerRoom: [...document.querySelectorAll('[data-gal-track]')].map(t => t.children.length),
    eyebrowsAboveHeadings: [...document.querySelectorAll('section')].filter(s => {
      const h = s.querySelector('h2'); if (!h) return false;
      const prev = h.previousElementSibling;
      return prev && getComputedStyle(prev).textTransform === 'uppercase' && parseFloat(getComputedStyle(prev).fontSize) < 15;
    }).length,

    quoteLines: [...document.querySelectorAll('.quote blockquote')].map(q => {
      const cs = getComputedStyle(q);
      return Math.round(q.getBoundingClientRect().height / parseFloat(cs.lineHeight));
    }),
    navScrimAlpha: (() => {
      const cs = getComputedStyle(document.querySelector('#nav'), '::before');
      return cs.backgroundImage.slice(0, 90);
    })(),
    naturalImages: [...document.images].filter(i => i.naturalWidth === 0).map(i => i.currentSrc || i.src)
  };
});

// --- functional probes ---------------------------------------------------------
report.checks.calendar = await safe(page, async () => {
  const q = s => document.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  q('#btnIn').click(); await wait(120);
  const opened = q('#calPop').dataset.open === 'true';
  const days = [...document.querySelectorAll('#grid1 .day[data-d]:not([disabled])')];
  const pastDisabled = [...document.querySelectorAll('#grid1 .day[data-d]')].some(d => d.disabled);
  const monthTitle = q('#calT1').textContent;
  days[0]?.click(); await wait(160);
  // the grid is rebuilt after each pick, so the nodes have to be requeried
  const days2 = [...document.querySelectorAll("#grid1 .day[data-d]:not([disabled])")];
  days2[3]?.click(); await wait(320);
  const inVal = q('#valIn').textContent, outVal = q('#valOut').textContent;

  // now force the invalid order and see whether an inline error appears
  q('#btnIn').click(); await wait(120);
  q('#calClear').click(); await wait(80);
  q('#calPop').dataset.open = 'false';
  q('#bookForm').requestSubmit(); await wait(120);
  const errShown = getComputedStyle(q('#errIn')).display !== 'none';

  return { opened, pastDisabled, monthTitle, inVal, outVal, errShown, dayCount: days.length };
});

report.checks.roomType = await safe(page, async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const q = s => document.querySelector(s);
  const lum = c => { const [r,g,b] = c.match(/[0-9.]+/g).slice(0,3).map(Number).map(v => { v/=255; return v<=0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4; }); return 0.2126*r+0.7152*g+0.0722*b; };
  const ratio = (a,b) => { const A=lum(a),B=lum(b); const [hi,lo]=A>B?[A,B]:[B,A]; return +((hi+0.05)/(lo+0.05)).toFixed(2); };
  q('#btnR').click(); await w(150);
  const popBg = getComputedStyle(q('#rPop')).backgroundColor;
  const sel = q(String.raw`#rPop .opt[aria-checked="true"]`);
  const out = {
    optTitle: ratio(getComputedStyle(sel.querySelector('.opt__t')).color, popBg),
    optSub: ratio(getComputedStyle(sel.querySelector('.opt__s')).color, popBg),
    fieldValue: ratio(getComputedStyle(q('#valR')).color, getComputedStyle(q('.booking__card')).backgroundColor),
    popInViewport: (() => { const r = q('#rPop').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })()
  };
  q('#rPop [data-room=twin]').click(); await w(150);
  out.picked = q('#valR').textContent;
  out.oneRow = Math.abs(q('#bookSubmit').getBoundingClientRect().bottom - q('#fIn').getBoundingClientRect().bottom) < 2;
  q('#rPop [data-room=any]') && q('#btnR').click();
  await w(120); q('#rPop [data-room=any]').click(); await w(120);
  return out;
});

report.checks.guests = await safe(page, async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  document.querySelector('#btnG').click(); await wait(100);
  const before = document.querySelector('#valG').textContent;
  document.querySelector('[data-step="children"][data-d="1"]').click(); await wait(60);
  const after = document.querySelector('#valG').textContent;
  return { before, after };
});

await page.close();

// --- language sweep ------------------------------------------------------------
for (const lang of ['hr', 'de']) {
  const p = await shoot(`02-hero-${lang}`, { width: 1440, height: 900, lang });
  report.checks[`lang_${lang}`] = await safe(p, () => {
    const q = s => document.querySelector(s);
    const heroBottom = q('.hero__cta').getBoundingClientRect().bottom;
    return {
      htmlLang: document.documentElement.lang,
      title: document.title,
      h1: q('.hero h1').textContent.replace(/\s+/g, ' ').trim(),
      guests: q('#valG').textContent,
      navLinksOneLine: q('.nav__links').getBoundingClientRect().height < 40,
      heroFitsViewport: heroBottom <= innerHeight,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      calMonth: (() => { q('#btnIn').click(); const m = q('#calT1').textContent; q('#calPop').dataset.open = 'false'; return m; })()
    };
  });
  await p.close();
}

// --- section shots, both themes, mobile, reduced motion ------------------------
{
  const mp = await shoot('19-mobile-nav-probe', { width: 390, height: 844 });
  report.checks.mobileNav = await safe(mp, () => {
    const r = s => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { w: Math.round(b.width), right: Math.round(b.right), visible: getComputedStyle(e).display !== 'none' }; };
    return { burger: r('#burger'), book: r('.nav .btn--gold'), langs: r('.nav .langs'), viewport: innerWidth,
             h1Lines: Math.round(document.querySelector('.hero h1').getBoundingClientRect().height / (parseFloat(getComputedStyle(document.querySelector('.hero h1')).fontSize) * 1.04)) };
  });
  await mp.close();

  const sp = await shoot('20-nav-solid-probe', { width: 1440, height: 900 });
  report.checks.navSolid = await safe(sp, async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const before = document.querySelector('#nav').classList.contains('is-solid');
    window.scrollTo(0, 600); await wait(400);
    const at600 = document.querySelector('#nav').classList.contains('is-solid');
    window.scrollTo(0, 1400); await wait(400);
    const at1400 = document.querySelector('#nav').classList.contains('is-solid');
    return { before, at600, at1400 };
  });
  await sp.close();
}

const shots = [
  ['03-booking',      { width: 1440, height: 900, at: '#book' }],
  ['04-about',        { width: 1440, height: 900, at: '#about' }],
  ['05-rooms',        { width: 1440, height: 900, at: '#rooms' }],
  ['06-house',        { width: 1440, height: 950, at: '#house' }],
  ['07-reviews-close',{ width: 1440, height: 950, at: '#reviews' }],
  ['08-footer',       { width: 1440, height: 900, at: '#contact' }],
  ['09-light-hero',   { width: 1440, height: 900, scheme: 'light' }],
  ['10-light-rooms',  { width: 1440, height: 900, scheme: 'light', at: '#rooms' }],
  ['11-light-house',  { width: 1440, height: 950, scheme: 'light', at: '#house' }],
  ['12-mobile-hero',  { width: 390,  height: 844 }],
  ['13-mobile-book',  { width: 390,  height: 844, at: '#book' }],
  ['14-mobile-rooms', { width: 390,  height: 844, at: '#rooms' }],
  ['15-mobile-house', { width: 390,  height: 844, at: '#house' }],
  ['16-tablet-hero',  { width: 820,  height: 1024 }],
  ['17-reduced',      { width: 1440, height: 900, reduce: true, at: '#about' }]
];
for (const [name, opts] of shots) { const p = await shoot(name, opts); await p.close(); }

// --- light-mode contrast -------------------------------------------------------
const lp = await shoot('18-light-probe', { width: 1440, height: 900, scheme: 'light', at: '#book' });
report.checks.lightContrast = await safe(lp, () => {
  const lum = c => {
    const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]; return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };
  const bgOf = el => { let n = el; while (n) { const c = getComputedStyle(n).backgroundColor; if (c && !/rgba?\(0, 0, 0, 0\)/.test(c)) return c; n = n.parentElement; } return 'rgb(255,255,255)'; };
  const g = document.querySelector('.btn--gold');
  return {
    body: ratio(getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor),
    goldBtn: ratio(getComputedStyle(g).color, bgOf(g)),
    muted: ratio(getComputedStyle(document.querySelector('.lead')).color, bgOf(document.querySelector('.lead'))),
    fieldLbl: ratio(getComputedStyle(document.querySelector('.lbl')).color, bgOf(document.querySelector('.lbl'))),
    placeholder: ratio(getComputedStyle(document.querySelector('#valIn')).color, bgOf(document.querySelector('#valIn'))),
    revScore: ratio(getComputedStyle(document.querySelector('.rev__score')).color, bgOf(document.querySelector('.rev__score')))
  };
});
await lp.close();

// Dash audit. Shell greps for \u escapes are unreliable in Git Bash, so the file
// is read here instead. Em-dashes must be zero. En-dashes are allowed only in the
// owner-supplied Croatian about copy, where they are ordinary punctuation.
{
  const src = await readFile('index.html', 'utf8');
  const d = { em: 0, en: 0, enLines: [] };
  src.split('\n').forEach((line, i) => {
    const em = [...line].filter(c => c === '—').length;
    const en = [...line].filter(c => c === '–').length;
    d.em += em; d.en += en;
    if (en) d.enLines.push(`${i + 1}: ${line.trim().slice(0, 44)}`);
  });
  report.checks.dashes = d;
}

await browser.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
