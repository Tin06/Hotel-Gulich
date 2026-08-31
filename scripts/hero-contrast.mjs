// Samples the actual composited hero pixels behind the headline and the buttons,
// then reports the worst-case WCAG ratio against the text colour drawn on top.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { existsSync } from 'node:fs';

const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
             'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const lin = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [hi, lo] = a > b ? [a, b] : [b, a]; return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };

const browser = await puppeteer.launch({ executablePath: exe, headless: 'shell', args: ['--hide-scrollbars'] });
const out = {};
for (const [lang, w, h] of [['en', 1440, 900], ['hr', 1440, 900], ['de', 1440, 900], ['hr', 390, 844]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  await page.goto(`http://localhost:4321/${lang}`, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await new Promise(r => setTimeout(r, 1400));               // let the entrance settle

  // hide the type so we can read the background it sits on
  const boxes = await page.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect();
      return { x: Math.max(0, Math.round(b.x)), y: Math.max(0, Math.round(b.y)), w: Math.round(b.width), h: Math.round(b.height) }; };
    const out = { h1: r('h1'), ghost: r('[data-t="hero-cta"] a:last-child'), nav: r('[data-t="nav-links"]') };
    document.querySelectorAll('h1, [data-t="hero-cta"], header a, header ul, header button, header div[class*=rounded]').forEach(e => e.style.visibility = 'hidden');
    return out;
  });
  const png = await page.screenshot({ type: 'png' });
  await page.close();

  const img = sharp(png);
  for (const [name, box] of Object.entries(boxes)) {
    if (!box || box.w < 2 || box.h < 2) continue;
    const { data, info } = await img.clone()
      .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
      .raw().toBuffer({ resolveWithObject: true });
    let worst = 0, sum = 0, n = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const L = lum(data[i], data[i + 1], data[i + 2]);
      if (L > worst) worst = L;
      sum += L; n++;
    }
    // the text painted over these pixels
    const fg = name === 'nav' ? lum(242, 240, 232) : name === 'ghost' ? lum(242, 240, 232) : lum(244, 242, 234);
    out[`${lang}@${w} ${name}`] = { worstPixel: ratio(fg, worst), mean: ratio(fg, sum / n) };
  }
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
