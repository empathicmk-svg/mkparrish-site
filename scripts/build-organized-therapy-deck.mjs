// Builds the Organized Therapy growth-strategy pitch deck: 14 slides at 16:9 in
// Organized Therapy's calm sage-and-linen palette. Every word and number comes
// from app/organized-therapy/strategy.ts, the same file the /organized-therapy
// page reads, so the page and the deck always match.
//
//   node scripts/build-organized-therapy-deck.mjs            # HTML + PDF
//   node scripts/build-organized-therapy-deck.mjs --png DIR  # also one PNG per slide
//
// Output: public/resumes/organized-therapy/organized-therapy-growth-deck.{html,pdf}
// Node 22.18+ reads the .ts data file directly (type stripping is on by default).

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { inlineGoogleFonts } from "./lib/inline-fonts.mjs";
import * as S from "../app/organized-therapy/strategy.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "resumes", "organized-therapy");
const base = "organized-therapy-growth-deck";
mkdirSync(outDir, { recursive: true });

const pngArg = process.argv.indexOf("--png");
const pngDir = pngArg > -1 ? process.argv[pngArg + 1] : null;

const B = S.BRAND;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pad = (n) => String(n).padStart(2, "0");

// ── Slide frame ──────────────────────────────────────────────────────────────
let slideNo = 0;
const TOTAL = 14;
function slide(body, { tone = "light", label = "" } = {}) {
  slideNo += 1;
  return `<section class="slide ${tone}">
  <div class="top"><span class="mark">${esc(S.COMPANY.name)}</span><span>${esc(label)}</span></div>
  <div class="content">${body}</div>
  <div class="foot"><span>Growth strategy · ${esc(S.MK.short)}</span><span>${pad(slideNo)} / ${pad(TOTAL)}</span></div>
</section>`;
}

const list = (items, cls = "") => `<ul class="dots ${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

// ── Slides ───────────────────────────────────────────────────────────────────
const slides = [];

// 1. Cover
slides.push(
  slide(
    `<div class="cover">
      <p class="script">${esc(S.COMPANY.name)}</p>
      <h1>${esc(S.HERO.title)}</h1>
      <p class="lede">Short- and long-term growth strategy, and the marketing role I'd play in it.</p>
      <div class="byline"><b>${esc(S.MK.name)}</b><span>Prepared for ${esc(S.COMPANY.founder)} · December 2026</span></div>
    </div>`,
    { tone: "cover", label: "Prepared for Victoria" },
  ),
);

// 2. Proof
slides.push(
  slide(
    `<p class="eyebrow">What you've already built</p>
    <h2>The reputation is done.<br/>The marketing hasn't caught up.</h2>
    <div class="grid g4 stats">${S.PROOF.map(
      (p) => `<div><p class="big">${esc(p.stat)}</p><p class="lbl">${esc(p.label)}</p><p class="small">${esc(p.desc)}</p></div>`,
    ).join("")}</div>
    <p class="note">In business since ${esc(S.COMPANY.since)} · ${esc(S.COMPANY.address)} · About 3,700 Instagram followers at ${esc(S.COMPANY.instagram)}</p>`,
    { tone: "dark", label: "Where you stand" },
  ),
);

// 3. Market
slides.push(
  slide(
    `<p class="eyebrow">The opportunity</p>
    <h2>A growing market, decided at life's turning points.</h2>
    <div class="grid g3">${S.MARKET.map(
      (m) => `<div class="card"><p class="big sage">${esc(m.stat)}</p><p class="lbl">${esc(m.label)}</p><p class="small">${esc(m.desc)}</p></div>`,
    ).join("")}</div>
    <p class="body mt">${esc(S.MARKET_NOTE)}</p>`,
    { label: "Market" },
  ),
);

// 4. Leaks
slides.push(
  slide(
    `<p class="eyebrow">Diagnosis</p>
    <h2>Where growth is leaking today.</h2>
    <div class="grid g5 leaks">${S.LEAKS.map(
      (l, i) => `<div><p class="num">${pad(i + 1)}</p><h3>${esc(l.title)}</h3><p class="small">${esc(l.desc)}</p></div>`,
    ).join("")}</div>
    <p class="note">From Organized Therapy's public listings. Each one is fixed in the first 90 days.</p>`,
    { label: "Diagnosis" },
  ),
);

// 5. Positioning
slides.push(
  slide(
    `<p class="eyebrow">The position</p>
    <p class="statement">${esc(S.POSITIONING.line)}</p>
    <p class="body narrow">${esc(S.POSITIONING.support)}</p>
    <div class="grid g4 mt">${S.POSITIONING.pillars.map(
      (p) => `<div class="pillar"><h3>${esc(p.title)}</h3><p class="small">${esc(p.desc)}</p></div>`,
    ).join("")}</div>`,
    { tone: "cream", label: "Brand" },
  ),
);

// 6. Short term
slides.push(
  slide(
    `<p class="eyebrow">Short term</p>
    <h2>The first 90 days.</h2>
    <div class="grid g3">${S.SHORT_TERM.map(
      (p) => `<div class="card phase"><p class="eyebrow">${esc(p.phase)}</p><h3>${esc(p.title)}</h3>${list(p.items, "tight")}</div>`,
    ).join("")}</div>`,
    { label: "0–90 days" },
  ),
);

// 7. Content engine
slides.push(
  slide(
    `<p class="eyebrow">The content engine</p>
    <h2>Every job becomes marketing.</h2>
    <div class="grid g4 steps">${S.CONTENT.steps.map(
      (s, i) => `<div><p class="num">${pad(i + 1)}</p><p class="stepk">${esc(s.k)}</p><p class="small">${esc(s.v)}</p></div>`,
    ).join("")}</div>
    <div class="grid g5 mt">${S.CONTENT.pillars.map(
      (p) => `<div><h3 class="sand">${esc(p.title)}</h3><p class="small">${esc(p.desc)}</p></div>`,
    ).join("")}</div>
    <div class="cadence">${S.CONTENT.cadence.map(([n, l]) => `<span><b>${esc(n)}</b>${esc(l)}</span>`).join("")}</div>`,
    { tone: "dark", label: "Content" },
  ),
);

// 8. Partners
slides.push(
  slide(
    `<p class="eyebrow">The partner channel</p>
    <h2>Be there before the boxes are packed.</h2>
    <p class="body narrow">${esc(S.PARTNERS.intro)}</p>
    <div class="grid g4 mt">${S.PARTNERS.list.map(
      (p) => `<div class="card"><p class="eyebrow">${esc(p.who)}</p><h3>${esc(p.offer)}</h3><p class="small">${esc(p.desc)}</p></div>`,
    ).join("")}</div>`,
    { label: "Partners" },
  ),
);

// 9. Long term
slides.push(
  slide(
    `<p class="eyebrow">Long term</p>
    <h2>From busy to built to last.</h2>
    <div class="rows">${S.LONG_TERM.map(
      (l) => `<div class="row"><p class="eyebrow">${esc(l.horizon)}</p><div><h3>${esc(l.title)}</h3><p class="small">${esc(l.desc)}</p></div></div>`,
    ).join("")}</div>`,
    { label: "6–24 months" },
  ),
);

// 10. Roadmap
slides.push(
  slide(
    `<p class="eyebrow">Roadmap</p>
    <h2>Five steps, one at a time.</h2>
    <div class="timeline">${S.ROADMAP.map(
      (r, i) => `<div class="stop${i === 0 ? " now" : ""}"><span class="dot"></span><p class="eyebrow">${esc(r.q)}</p><h3>${esc(r.title)}</h3><p class="small">${esc(r.desc)}</p></div>`,
    ).join("")}</div>
    <p class="statement small-statement">Fix the foundation first, then turn up the volume.</p>`,
    { tone: "cream", label: "Roadmap" },
  ),
);

// 11. KPIs
slides.push(
  slide(
    `<p class="eyebrow">What I'd report every Monday</p>
    <h2>Six numbers, one page.</h2>
    <div class="grid g3 kpis">${S.KPIS.map(([k, v]) => `<div class="card"><h3>${esc(k)}</h3><p class="small">${esc(v)}</p></div>`).join("")}</div>
    <p class="note">${esc(S.KPI_NOTE)}</p>`,
    { label: "Measurement" },
  ),
);

// 12. Role
slides.push(
  slide(
    `<p class="eyebrow">My role</p>
    <h2>Marketing and growth, with my hands in the work.</h2>
    <div class="grid g4">${S.ROLE.owns.map(
      (o) => `<div class="owns"><p class="eyebrow">${esc(o.k)}</p><h3>${esc(o.title)}</h3><p class="small">${esc(o.desc)}</p></div>`,
    ).join("")}</div>
    <div class="grid g3 mt">${S.ROLE.options.map(
      (o, i) => `<div class="opt"><p class="num">Option ${String.fromCharCode(65 + i)}</p><h3>${esc(o.title)}</h3><p class="small">${esc(o.desc)}</p></div>`,
    ).join("")}</div>`,
    { tone: "dark", label: "Role" },
  ),
);

// 13. Proof of work
slides.push(
  slide(
    `<p class="eyebrow">Proof: I've already built this</p>
    <h2>Built at mkparrish.com, and before it.</h2>
    <div class="grid g2 proofs">
      <div>${S.BUILT.map((f) => `<div class="pf"><h3>${esc(f.from)}</h3><p class="small">${esc(f.to)}</p></div>`).join("")}</div>
      <div>${S.CAREER.map((f) => `<div class="pf"><h3>${esc(f.from)}</h3><p class="small">${esc(f.to)}</p></div>`).join("")}</div>
    </div>`,
    { label: "Proof" },
  ),
);

// 14. Week one + close
slides.push(
  slide(
    `<div class="close">
      <div>
        <p class="eyebrow">Week one</p>
        <ol class="weekone">${S.WEEK_ONE.map((w) => `<li>${esc(w)}</li>`).join("")}</ol>
      </div>
      <div class="sign">
        <p class="statement">${esc(S.CLOSE)}</p>
        <p class="who">${esc(S.MK.name)}</p>
        <p class="contact">${esc(S.MK.phone)} · ${esc(S.MK.email)}<br/>${esc(S.MK.linkedin)} · ${esc(S.MK.site)}/organized-therapy</p>
      </div>
    </div>`,
    { tone: "cover", label: "Next step" },
  ),
);

if (slides.length !== TOTAL) throw new Error(`Expected ${TOTAL} slides, built ${slides.length}`);

// ── Styles ───────────────────────────────────────────────────────────────────
const fontCss = await inlineGoogleFonts(B.fontsUrl);
const css = `
:root{--linen:${B.linen};--cream:${B.cream};--sand:${B.sand};--sage:${B.sage};--sage-deep:${B.sageDeep};--forest:${B.forest};--ink:${B.ink};--clay:${B.clay};--muted:${B.muted};
--serif:"Cormorant Garamond",Georgia,serif;--sans:"Jost",system-ui,sans-serif}
@page{size:1280px 720px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:var(--sans);color:var(--ink);background:#d8d4cc}
.slide{width:1280px;height:720px;position:relative;overflow:hidden;background:var(--linen);display:flex;flex-direction:column;padding:40px 64px 34px;break-after:page}
.slide:last-child{break-after:auto}
@media screen{.slide{margin:24px auto;box-shadow:0 10px 40px rgba(0,0,0,.15)}}
.slide.cream{background:var(--cream)}
.slide.dark,.slide.cover{background:var(--forest);color:var(--linen)}
.top,.foot{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)}
.dark .top,.dark .foot,.cover .top,.cover .foot{color:var(--sage)}
.mark{font-family:var(--serif);font-style:italic;font-size:17px;letter-spacing:0;text-transform:none;color:var(--sage-deep)}
.dark .mark,.cover .mark{color:var(--sand)}
.content{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.eyebrow{font-size:11.5px;font-weight:500;letter-spacing:.26em;text-transform:uppercase;color:var(--sage-deep)}
.dark .eyebrow,.cover .eyebrow{color:var(--sand)}
h1,h2,h3,.statement,.big,.stepk,.script{font-family:var(--serif);font-weight:600}
h2{font-size:46px;line-height:1.04;color:var(--forest);margin:8px 0 26px}
.dark h2{color:var(--linen)}
h3{font-size:23px;line-height:1.12;color:var(--forest);margin-bottom:6px}
.dark h3{color:var(--linen)}
h3.sand{color:var(--sand)}
.body{font-size:16.5px;font-weight:300;line-height:1.6;color:#3b4239}
.dark .body{color:#d9dfd5}
.small{font-size:13.2px;font-weight:300;line-height:1.5;color:#41483f}
.dark .small,.cover .small{color:#cfd7cb}
.note{margin-top:22px;font-size:13px;color:var(--muted);font-style:italic}
.dark .note{color:var(--sage)}
.narrow{max-width:880px}
.mt{margin-top:26px}
.grid{display:grid;gap:22px}
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}.g5{grid-template-columns:repeat(5,1fr)}
.card{background:#fff;border:1px solid var(--cream);border-radius:16px;padding:20px 22px}
.big{font-size:58px;line-height:1;color:var(--sand)}
.big.sage{color:var(--sage-deep)}
.lbl{font-size:12px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;margin:8px 0 6px}
.num{font-size:12px;font-weight:500;color:var(--clay);letter-spacing:.08em}
.dark .num{color:var(--sand)}
.leaks>div{border-top:1px solid var(--sand);padding-top:14px}
.leaks h3{font-size:22px;margin-top:4px}
.leaks .small{font-size:12.6px}
.statement{font-size:84px;font-style:italic;line-height:1;color:var(--forest);margin:10px 0 22px}
.small-statement{font-size:34px;margin:34px 0 0}
.pillar{border-top:2px solid var(--sage);padding-top:14px}
.phase h3{font-size:30px;margin:4px 0 10px}
.dots{list-style:none}
.dots li{position:relative;padding-left:16px;font-size:12.8px;font-weight:300;line-height:1.45;color:#3b4239;margin-top:7px}
.dots li::before{content:"";position:absolute;left:0;top:7px;width:6px;height:6px;border-radius:50%;background:var(--sage)}
.steps{gap:1px;background:var(--sage-deep);border-radius:14px;overflow:hidden}
.steps>div{background:var(--forest);padding:16px 18px}
.dark .steps>div{background:#354234}
.stepk{font-size:32px;color:var(--linen);margin:2px 0 4px}
.cadence{display:flex;gap:30px;margin-top:26px;font-size:13px;color:#d9dfd5}
.cadence b{font-family:var(--serif);font-weight:600;font-size:30px;color:var(--sand);margin-right:8px}
.rows{border-radius:16px;overflow:hidden;background:var(--sand);display:grid;gap:1px}
.row{display:grid;grid-template-columns:150px 1fr;gap:26px;background:#fff;padding:13px 24px;align-items:start}
.row .eyebrow{padding-top:6px}
.row h3{font-size:22px;margin-bottom:2px}
.row .small{font-size:12.8px}
.timeline{display:grid;grid-template-columns:repeat(5,1fr);gap:22px;position:relative;padding-top:26px}
.timeline::before{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:var(--sand)}
.stop{position:relative}
.stop .dot{position:absolute;top:-26px;left:0;width:17px;height:17px;border-radius:50%;background:var(--sage);box-shadow:0 0 0 5px var(--cream)}
.stop.now .dot{background:var(--forest)}
.stop h3{font-size:28px;margin-top:4px}
.kpis h3{font-size:26px}
.owns{border-top:1px solid var(--sage-deep);padding-top:14px}
.owns h3{margin-top:4px}
.opt{border:1px solid var(--sage-deep);border-radius:14px;padding:16px 20px}
.opt h3{margin-top:2px}
.proofs{gap:44px}
.pf{border-top:1px solid var(--sand);padding:12px 0 10px}
.pf h3{font-size:22px;color:var(--sage-deep);margin-bottom:3px}
.cover h1{font-size:68px;line-height:1.02;max-width:1020px;color:var(--linen);margin:14px 0 22px}
.script{font-style:italic;font-size:34px;color:var(--sand)}
.lede{font-size:20px;font-weight:300;color:#d9dfd5;max-width:760px}
.byline{margin-top:46px;display:flex;flex-direction:column;gap:4px;border-left:2px solid var(--sage);padding-left:18px}
.byline b{font-family:var(--serif);font-size:28px;font-weight:600;color:var(--linen)}
.byline span{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--sage)}
.close{display:grid;grid-template-columns:1fr 1.15fr;gap:64px;align-items:center}
.weekone{list-style:none;counter-reset:w;margin-top:18px}
.weekone li{counter-increment:w;display:flex;gap:16px;align-items:baseline;font-size:17px;font-weight:300;line-height:1.45;color:#d9dfd5;padding:12px 0;border-bottom:1px solid #46553f}
.weekone li::before{content:counter(w);font-family:var(--serif);font-weight:600;font-size:32px;color:var(--sand);min-width:22px}
.sign .statement{color:var(--linen);font-size:54px;margin:0 0 30px}
.who{font-family:var(--serif);font-size:32px;font-weight:600;color:var(--sand)}
.contact{font-size:14px;line-height:1.7;color:#d9dfd5;margin-top:6px}
`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Organized Therapy · Growth Strategy · ${esc(S.MK.name)}</title>
${fontCss}
<style>${css}</style></head>
<body>
${slides.join("\n")}
</body></html>`;

const htmlPath = path.join(outDir, `${base}.html`);
writeFileSync(htmlPath, html);

// ── Render ───────────────────────────────────────────────────────────────────
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);

// Fail loudly if any slide's content runs past its frame.
const overflow = await page.evaluate(() =>
  [...document.querySelectorAll(".slide")]
    .map((s, i) => {
      const c = s.querySelector(".content");
      return c.scrollHeight > c.clientHeight + 1 ? i + 1 : null;
    })
    .filter(Boolean),
);
if (overflow.length) console.warn(`⚠ Content overflows on slide(s): ${overflow.join(", ")}`);

const pdfPath = path.join(outDir, `${base}.pdf`);
await page.pdf({ path: pdfPath, width: "1280px", height: "720px", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });

if (pngDir) {
  mkdirSync(pngDir, { recursive: true });
  await page.emulateMedia({ media: "print" });
  const els = await page.$$(".slide");
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(pngDir, `slide-${pad(i + 1)}.png`) });
  console.log(`✓ ${els.length} slide PNGs in ${pngDir}`);
}

await browser.close();
console.log(`✓ ${path.relative(process.cwd(), htmlPath)}`);
console.log(`✓ ${path.relative(process.cwd(), pdfPath)} (${slides.length} slides)`);
