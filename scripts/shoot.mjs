// Visual and behavioural verification for the Next build.
// Drives the dev server with the system Chrome/Edge, writes screenshots and a
// machine-checkable report to .shots/. Needs `npm run dev` running.
import puppeteer from "puppeteer-core";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const exe = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!exe) { console.error("no chrome/edge found"); process.exit(1); }

const OUT = process.env.OUT || ".shots";
const BASE = process.env.BASE || "http://localhost:4321";
await mkdir(OUT, { recursive: true });

/** The five sizes the site is designed against. Mobile is the base layer. */
const SIZES = [
  { name: "mobile", w: 390, h: 844 },
  { name: "tablet", w: 820, h: 1180 },
  { name: "laptop", w: 1280, h: 800 },
  { name: "monitor", w: 1600, h: 900 },
  { name: "widescreen", w: 2100, h: 1080 },
];

const browser = await puppeteer.launch({
  executablePath: exe,
  headless: "shell",
  args: ["--hide-scrollbars", "--force-device-scale-factor=1"],
});

const report = { errors: [], failed: [], sizes: {}, behaviour: {}, dashes: null };

async function page(size, { scheme = "dark", lang = "hr", reduce = false } = {}) {
  const p = await browser.newPage();
  p.on("pageerror", (e) => report.errors.push(`${size.name}/${lang}: ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error") report.errors.push(`${size.name}/${lang} console: ${m.text()}`); });
  p.on("requestfailed", (r) => report.failed.push(`${size.name}: ${r.url()} ${r.failure()?.errorText}`));
  await p.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: scheme },
    { name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" },
  ]);
  await p.setViewport({ width: size.w, height: size.h, deviceScaleFactor: 1 });
  await p.goto(`${BASE}/${lang}`, { waitUntil: "networkidle0", timeout: 60000 });
  await p.evaluate(async () => { await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 900));
  return p;
}

const probe = `(() => {
  const lin = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const lum = c => { const m = c.match(/[0-9.]+/g); if (!m) return 0;
    const [r, g, b] = m.slice(0, 3).map(Number); return 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b); };
  const ratio = (a, b) => { const A = lum(a), B = lum(b); const [hi, lo] = A > B ? [A, B] : [B, A];
    return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };
  const bgOf = el => { let n = el; while (n) { const c = getComputedStyle(n).backgroundColor;
    if (c && !/rgba?\\(0, 0, 0, 0\\)/.test(c)) return c; n = n.parentElement; } return 'rgb(255,255,255)'; };
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const cols = el => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;
  const visible = el => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;

  const heroCta = q('[data-t="hero-cta"]').getBoundingClientRect();
  const ctas = qa('a[href="#book"], button[type="submit"]').filter(b => b.getBoundingClientRect().width > 0).map(b => {
    const cs = getComputedStyle(b), r = b.getBoundingClientRect();
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const inner = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    return { label: b.textContent.trim().slice(0, 20), lines: Math.max(1, Math.round(inner / lh)), contrast: ratio(cs.color, bgOf(b)) };
  });

  return {
    viewport: { w: innerWidth, h: innerHeight },
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    heroFits: heroCta.bottom <= innerHeight,
    heroCtaBottom: Math.round(heroCta.bottom),
    navHeight: Math.round(q('header').getBoundingClientRect().height),
    navLinksVisible: visible(q('[data-t="nav-links"]')),
    burgerVisible: visible(q('header button[aria-controls="nav-sheet"]')),
    langSwitchVisible: visible(q('header a[hreflang]')),
    bookingCols: cols(q('#book form')),
    roomIsSplit: (() => { const r = q('[data-t="room-track"] > article'); return r ? cols(r) === 2 : false; })(),
    roomWidthMatchesTrack: (() => { const t = q('[data-t="room-track"]'), r = t.firstElementChild;
      return Math.abs(r.getBoundingClientRect().width - t.clientWidth) < 2; })(),
    bentoCols: cols(q('#house [data-t="cell"]').parentElement),
    bentoCells: qa('[data-t="cell"]').length,
    quoteLines: qa('[data-t="quote"] blockquote').map(b =>
      Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight))),
    factsCols: cols(q('#about .border-t')?.parentElement ?? document.body),
    ctaLines: [...new Set(ctas.map(c => c.lines))],
    ctaMinContrast: Math.min(...ctas.map(c => c.contrast)),
    contrast: {
      body: ratio(getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor),
      muted: ratio(getComputedStyle(q('#about p.text-muted, #about .text-muted')).color, bgOf(q('#about'))),
      fieldLabel: ratio(getComputedStyle(q('[data-t="field-label"]')).color, bgOf(q('[data-t="field-label"]'))),
      pickerValue: ratio(getComputedStyle(q('[data-t="picker-value"]')).color, bgOf(q('[data-t="picker-value"]'))),
    },
    brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src),
  };
})()`;

for (const size of SIZES) {
  const p = await page(size);
  report.sizes[size.name] = await p.evaluate(probe).catch((e) => ({ ERROR: e.message }));
  await p.screenshot({ path: `${OUT}/01-${size.name}-hero.png` });
  for (const [file, sel] of [["book", "#book"], ["about", "#about"], ["rooms", "#rooms"], ["house", "#house"], ["reviews", "#reviews"]]) {
    await p.evaluate((s) => {
      document.querySelectorAll("[class*='opacity-0']").forEach((e) => e.classList.remove("opacity-0", "translate-y-6"));
      const el = document.querySelector(s);
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
    }, sel);
    await new Promise((r) => setTimeout(r, 800));
    await p.screenshot({ path: `${OUT}/02-${size.name}-${file}.png` });
  }
  await p.close();
}

// light scheme on the two most common desktop sizes
for (const size of SIZES.filter((s) => s.name === "laptop" || s.name === "mobile")) {
  const p = await page(size, { scheme: "light" });
  await p.screenshot({ path: `${OUT}/03-${size.name}-light.png` });
  await p.close();
}

// --- behaviour, on laptop ------------------------------------------------------
{
  const p = await page(SIZES[2]);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  report.behaviour.booking = await p.evaluate(async () => {
    const w = (ms) => new Promise((r) => setTimeout(r, ms));
    const q = (s) => document.querySelector(s);
    const buttons = [...document.querySelectorAll("#book form button[aria-haspopup='dialog']")];
    buttons[0].click(); await w(300);
    const calOpen = !!q("#book [role='dialog']");
    const days = [...document.querySelectorAll("#book [role='gridcell']:not(:disabled)")];
    const pastDisabled = [...document.querySelectorAll("#book [role='gridcell']")].some((d) => d.disabled);
    const month = q("#book .capitalize")?.textContent ?? "";
    days[0].click(); await w(320);
    const days2 = [...document.querySelectorAll("#book [role='gridcell']:not(:disabled)")];
    days2[3].click(); await w(500);
    const vals = [...document.querySelectorAll("[data-t='picker-value']")].map((v) => v.textContent);

    // room type
    buttons[3].click(); await w(300);
    const opts = [...document.querySelectorAll("#book [role='radio']")].map((b) => b.textContent);
    document.querySelectorAll("#book [role='radio']")[2].click(); await w(300);
    const roomVal = document.querySelectorAll("[data-t='picker-value']")[3].textContent;

    // guests
    buttons[2].click(); await w(300);
    const before = document.querySelectorAll("[data-t='picker-value']")[2].textContent;
    [...document.querySelectorAll("#book [role='dialog'] button")].find((b) => b.textContent.includes("+")).click();
    await w(250);
    const after = document.querySelectorAll("[data-t='picker-value']")[2].textContent;
    document.body.click(); await w(200);

    let opened = null;
    window.open = (u) => { opened = u; return null; };
    q("#book form button[type='submit']").click(); await w(400);
    return { calOpen, pastDisabled, month, vals, opts, roomVal, before, after, deeplink: opened };
  });

  report.behaviour.lightbox = await p.evaluate(async () => {
    const w = (ms) => new Promise((r) => setTimeout(r, ms));
    const q = (s) => document.querySelector(s);
    document.querySelector("[data-t='gal-track'] button").click(); await w(700);
    const dlg = q("[data-t='lb']");
    const img = q("[data-t='lb-stage'] img").getBoundingClientRect();
    const cap = q("[data-t='lb-cap']").getBoundingClientRect();
    const out = {
      open: dlg.open,
      title: q("[data-t='lb-cap'] span").textContent,
      capBottomLeftOnImage: Math.abs(cap.left - img.left) < 2 && Math.abs(cap.bottom - img.bottom) < 2,
      capInsideImage: cap.width <= img.width + 2,
    };
    dlg.close(); await w(300);
    out.closed = !dlg.open;
    document.querySelectorAll("[data-t='cell'] button")[0].click(); await w(600);
    out.bentoTitle = q("[data-t='lb-cap'] span").textContent;
    q("[data-t='lb']").close();
    return out;
  });

  await p.close();
}

// --- the three language routes -------------------------------------------------
for (const lang of ["en", "hr", "de"]) {
  const p = await page(SIZES[2], { lang });
  report.behaviour[`lang_${lang}`] = await p.evaluate(() => ({
    htmlLang: document.documentElement.lang,
    title: document.title,
    h1: document.querySelector("h1").textContent,
    canonical: document.querySelector("link[rel=canonical]")?.getAttribute("href"),
    alternates: [...document.querySelectorAll("link[rel=alternate]")].length,
    guests: document.querySelectorAll("[data-t='picker-value']")[2]?.textContent,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await p.close();
}

// --- dash audit over the source ------------------------------------------------
{
  const files = ["src/lib/i18n.ts"];
  const d = { em: 0, en: 0, enLines: [] };
  for (const f of files) {
    const src = await readFile(f, "utf8");
    src.split("\n").forEach((line, i) => {
      const em = [...line].filter((c) => c === "—").length;
      const en = [...line].filter((c) => c === "–").length;
      d.em += em; d.en += en;
      if (en) d.enLines.push(`${f}:${i + 1}`);
    });
  }
  report.dashes = d;
}

await browser.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
