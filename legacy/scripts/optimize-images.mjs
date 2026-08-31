// Builds responsive AVIF / WebP / JPG variants from assets/img/raw into assets/img.
// Selection lives in SELECTION: <slug> -> raw file prefix number.
import sharp from 'sharp';
import { readdir, mkdir, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const RAW = 'assets/img/raw';
const OUT = 'assets/img';
const WIDTHS = [640, 1280, 1920];

const SELECTION = {
  // a string is a path, a number is the NN- prefix of a file in assets/img/raw
  'porec':            'assets/img/raw/porec.jpg',
  'well-new':         'assets/img/raw/well-new.jpg',
  'outdoor':          'assets/img/raw/outdoor.jpg',
  'hero-facade':      13,
  'house-facade':      9,
  'well':             18,
  'lounge':            5,
  'breakfast':        11,
  'dining-hall':       4,
  'terrace':           6,
  'garden-gazebo':    37,
  'garden-parasols':  15,
  'double-01':        47,
  'double-02':         2,
  'double-03':        27,
  'double-04':        60,
  'double-05':        74,
  'twin-01':          24,
  'twin-02':          28,
  'twin-03':          30,
  'twin-04':          43,
  'twin-05':          25
};

const files = await readdir(RAW);
const byNum = new Map(files.map(f => [Number(f.split('-')[0]), f]));
await mkdir(OUT, { recursive: true });

const manifest = {};
for (const [slug, ref] of Object.entries(SELECTION)) {
  const src = typeof ref === 'string' ? ref : byNum.get(ref);
  if (!src) { console.error(`MISSING source ${ref} for ${slug}`); continue; }
  const input = typeof ref === 'string' ? ref : join(RAW, src);
  const meta = await sharp(input).metadata();
  const widths = WIDTHS.filter(w => w <= meta.width);
  if (!widths.includes(meta.width) && widths.length < WIDTHS.length) widths.push(meta.width);

  for (const w of widths) {
    const done = await access(join(OUT, `${slug}-${w}.jpg`)).then(()=>true,()=>false);
    if (done) continue;
    const base = sharp(input).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55, effort: 3 }).toFile(join(OUT, `${slug}-${w}.avif`));
    await base.clone().webp({ quality: 74 }).toFile(join(OUT, `${slug}-${w}.webp`));
    await base.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(join(OUT, `${slug}-${w}.jpg`));
  }
  // low-quality placeholder, inlined as a data URI to keep CLS at zero while decoding
  const lqip = await sharp(input).resize({ width: 24 }).blur(1).jpeg({ quality: 40 }).toBuffer();
  manifest[slug] = {
    widths,
    width: meta.width,
    height: meta.height,
    ratio: +(meta.width / meta.height).toFixed(4),
    lqip: `data:image/jpeg;base64,${lqip.toString('base64')}`,
    source: src
  };
  console.log(`${slug.padEnd(18)} ${meta.width}x${meta.height}  ${widths.join(',')}`);
}
await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\n${Object.keys(manifest).length} images -> ${OUT}/manifest.json`);
