/**
 * Customer thank-you letter on MK's Mercedes-Benz of Smithtown letterhead.
 * Put each customer's letter in marketing/mercedes-smithtown/letters/<slug>.json
 * (copy example.json), then run:
 *   node marketing/mercedes-smithtown/build-thank-you-letter.mjs marketing/mercedes-smithtown/letters/<slug>.json
 * Writes a print-ready Letter-size PDF, the HTML and a PNG preview to
 * output/mercedes-smithtown/letters/.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const OUT  = path.join(ROOT, 'output', 'mercedes-smithtown', 'letters');
const FONTS = fs.readFileSync(path.join(ROOT, 'scripts', 'assets', 'fonts-embedded.css'), 'utf8');

const CARD = {
  name: 'Mary Kate Parrish',
  title: 'Sales & Leasing Consultant',
  work: '631.366.6417',
  cell: '347.853.4238',
  email: 'mparrish@mbofsmithtown.com',
  web: 'mbofsmithtown.com',
  store: 'Mercedes-Benz of Smithtown',
  address: '630 Middle Country Road · St. James, NY 11780',
};

// Customer details live in letters/<slug>.json, which git ignores because this
// repository is public. Copy letters/example.json to start a new letter.
const file = process.argv[2] ?? path.join(HERE, 'letters', 'example.json');
const LETTER = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));

const esc = s => s.replace(/&(?!amp;|#)/g, '&amp;');

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Thank you, ${LETTER.to.join(' & ')}</title>
<style>
  ${FONTS}
  @page { size: Letter; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { background: #fff; }
  .page { width: 8.5in; height: 11in; position: relative; overflow: hidden;
          font-family: 'DM Sans', sans-serif; color: #1a1a1a; }

  /* Letterhead */
  .head { background: #080808; color: #F0F0EE; padding: .5in .75in .38in;
          display: flex; justify-content: space-between; align-items: flex-end; }
  .store { font-family: 'Playfair Display', serif; font-size: 25pt; letter-spacing: .01em; line-height: 1; }
  .group { margin-top: 9pt; font-size: 7.5pt; letter-spacing: .26em; text-transform: uppercase; color: #B0B0B0; }
  .who { text-align: right; font-size: 7.5pt; letter-spacing: .14em; text-transform: uppercase;
         color: #B0B0B0; line-height: 1.8; }
  .who b { display: block; font-family: 'Bebas Neue', sans-serif; font-weight: 400;
           font-size: 18pt; letter-spacing: .08em; color: #F0F0EE; line-height: 1; margin-bottom: 4pt; }
  .rule { height: 3pt; background: linear-gradient(90deg, #8a8a8a, #e6e6e6 35%, #9a9a9a 60%, #f4f4f4 80%, #8a8a8a); }

  /* Letter */
  .body { padding: .5in .95in 0; font-size: 10.6pt; line-height: 1.62; }
  .meta { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 22pt; }
  .to { font-size: 10.4pt; line-height: 1.5; }
  .to .veh { margin-top: 3pt; font-size: 7.5pt; letter-spacing: .2em; text-transform: uppercase; color: #777; }
  .date { font-size: 9.5pt; color: #555; }
  .hello { font-family: 'Playfair Display', serif; font-size: 15pt; margin-bottom: 12pt; }
  p { margin-bottom: 10pt; }
  ul { list-style: none; margin: -2pt 0 12pt 6pt; }
  li { position: relative; padding-left: 16pt; margin-bottom: 4pt; }
  li::before { content: ''; position: absolute; left: 0; top: .62em; width: 6pt; height: 6pt;
               border-radius: 50%; background: #FFB5D0; }
  .welcome { font-family: 'Playfair Display', serif; font-style: italic; font-size: 12pt; }
  .sign { margin-top: 18pt; }
  .script { font-family: 'Playfair Display', serif; font-style: italic; font-size: 24pt; line-height: 1.2;
            margin: 4pt 0 2pt; color: #080808; }
  .sign .t { font-size: 8pt; letter-spacing: .16em; text-transform: uppercase; color: #777; }

  /* Footer */
  .foot { position: absolute; left: .75in; right: .75in; bottom: 0; padding: 14pt 0 26pt;
          border-top: 1px solid #ddd; display: flex; justify-content: space-between; white-space: nowrap;
          font-size: 7pt; letter-spacing: .08em; text-transform: uppercase; color: #666; }
  .foot span b { color: #1a1a1a; font-weight: 600; }
  .foot::before { content: ''; position: absolute; left: 0; top: -1.5pt; width: 34pt; height: 2pt; background: #FFB5D0; }
</style></head>
<body><div class="page">
  <header class="head">
    <div>
      <div class="store">${CARD.store}</div>
      <div class="group">Competition Automotive Group</div>
    </div>
    <div class="who"><b>${CARD.name}</b>${esc(CARD.title)}</div>
  </header>
  <div class="rule"></div>

  <main class="body">
    <div class="meta">
      <div class="to">${LETTER.to.join('<br>')}<div class="veh">${LETTER.vehicle}</div></div>
      <div class="date">${LETTER.date}</div>
    </div>
    <div class="hello">${LETTER.salutation}</div>
    ${LETTER.body.map(t => `<p>${t}</p>`).join('\n    ')}
    <ul>${LETTER.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    ${LETTER.closing.map((t, i, a) => `<p${i === a.length - 1 ? ' class="welcome"' : ''}>${t}</p>`).join('\n    ')}
    <div class="sign">
      ${LETTER.signoff}
      <div class="script">Mary Kate</div>
      <div><b>${CARD.name}</b></div>
      <div class="t">${esc(CARD.title)} · ${CARD.store}</div>
    </div>
  </main>

  <footer class="foot">
    <span>${CARD.address}</span>
    <span>Work <b>${CARD.work}</b> · Cell <b>${CARD.cell}</b></span>
    <span>${CARD.email}</span>
  </footer>
</div></body></html>`;

fs.mkdirSync(OUT, { recursive: true });
const base = path.join(OUT, LETTER.slug);
fs.writeFileSync(`${base}.html`, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: `${base}.pdf`, format: 'Letter', printBackground: true, preferCSSPageSize: true });
await page.screenshot({ path: `${base}.png`, fullPage: true });
const overflow = await page.evaluate(() => {
  const main = document.querySelector('.body').getBoundingClientRect();
  const foot = document.querySelector('.foot').getBoundingClientRect();
  return main.bottom - foot.top;
});
await browser.close();
if (overflow > -8) console.warn(`Warning: letter body runs into the footer by ${Math.round(overflow + 8)}px`);
console.log(`Wrote ${base}.pdf, .html and .png`);
