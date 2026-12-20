// Builds the Sel:pH Beauty Head of Marketing application — a two-page resume
// and a one-page cover letter — in the mkparrish.com type system (Bebas Neue,
// Playfair Display italic, DM Sans), rendered to HTML + US Letter PDF in
// public/resumes/selph/.
//
//   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/build-selph-application.mjs

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "resumes", "selph");
mkdirSync(outDir, { recursive: true });

const contact = {
  location: "Long Island & New York, NY",
  phone: "(347) 853-4238",
  email: "mkp414@icloud.com",
  linkedin: "linkedin.com/in/mkparrish",
  site: "mkparrish.com",
};

const title = "Head of Marketing · Beauty, CPG & Retail Growth";

const summary =
  "Hands-on marketing leader with nearly two decades building consumer brands from strategy through execution, across beauty and lifestyle media, national retail, and consumer products. I led brand and monetization strategy for Clevver, a top digital destination for beauty and style, and Smosh, then YouTube's #1 channel, growing a creator network to 80M+ monthly viewers in the Gen Z audience. I've run retail channel marketing supporting $20M+ in product revenue across national retail partners, and national marketing for a manufacturer selling through distributors and direct to consumers. I build the plan, brief the creative, manage the agencies and budget, and stay accountable for sell-through.";

const expertise = [
  "Brand Strategy & Positioning",
  "National Retail & Shopper Marketing",
  "Retail Sell-Through & Trade Programs",
  "Influencer, Creator & Affiliate Programs",
  "Gen Z Social & Content (TikTok, IG, YouTube)",
  "Beauty & Lifestyle Brand Partnerships",
  "Experiential & Event Marketing",
  "Agency & Partner Management",
  "Building & Leading Marketing Teams",
  "Paid Social & Performance Media",
  "Budget Ownership & ROI",
  "DTC, Email & Retention",
  "Test-and-Learn / A/B Testing",
];

const tools =
  "Meta & TikTok Ads · Google Ads & Analytics · Salesforce & CRM · BigQuery & SQL · Figma · Excel modeling · AI & prompt engineering";

const roles = [
  {
    title: "Founder & Principal, Fractional Marketing",
    org: "MK Parrish",
    meta: "New York, NY · Jan 2026 – Present",
    blurb: "Independent consultancy delivering brand strategy, campaign launches, and agency and partner program design for consumer and technology clients.",
    bullets: [
      "Build client marketing strategies and carry them all the way to launch: channel plan, brief, creative direction, build, QA, and post-campaign read.",
      "Scope, brief, and manage creative, media, and web agencies on clients' behalf, setting service levels and holding partners to performance goals.",
      "Run test-and-learn programs across creative, offer, audience, and landing page; delivered $40M+ in influenced pipeline across engagements.",
    ],
  },
  {
    title: "Marketing Manager",
    org: "Atlantic Ultraviolet Corporation",
    meta: "Hauppauge, NY · Nov 2024 – Apr 2025",
    blurb: "Owned national marketing for a Long Island manufacturer across a distributor and dealer network plus direct-to-consumer demand.",
    bullets: [
      "Led the national marketing plan, aligning campaign calendars and co-marketing with regional sales goals to drive traffic and sell-through.",
      "Built a partner marketing toolkit (campaign-in-a-box assets, co-branded creative, and training) that let partners run campaigns without central support.",
      "Launched omnichannel campaigns across paid social, programmatic, email, webinars, and events, from brief through post-launch reporting.",
      "Owned the paid media budget, reallocating spend by return and building KPI dashboards that tied marketing to revenue.",
    ],
  },
  {
    title: "Senior Channel Marketing Manager",
    org: "Ericsson (Vonage)",
    meta: "Remote · Nov 2019 – Oct 2024",
    blurb: "Owned partner marketing strategy and regional go-to-market across a global reseller, referral, and agency ecosystem.",
    bullets: [
      "Scaled EMEA partner marketing from launch to $200M+ in influenced revenue, raising partner engagement 45% with localized campaigns.",
      "Launched Dollars for Demos, an incentive and co-marketing program that shortened sales cycles 30% and lifted win rates 15%.",
      "Directed cross-functional and agency teams across creative, web, and field marketing to deliver integrated campaigns on deadline and on budget.",
    ],
  },
  {
    title: "Senior Partner Account Manager",
    org: "DEFY Media (Alloy Digital)",
    meta: "New York, NY · Jul 2012 – Oct 2016",
    blurb: "Directed partner strategy and brand partnerships at a leading youth entertainment, fashion, and beauty network.",
    bullets: [
      "Led monetization and brand strategy for Clevver (ClevverTV and Clevver Style), a top digital destination for beauty, fashion, and style, and for Smosh, then YouTube's #1 channel.",
      "Scaled the creator and publisher network to 150+ partners, reaching 80M+ monthly viewers and 600M+ views across a young, social-first audience.",
      "Launched multimillion-dollar branded content programs with Sony, Warner Bros., and Google, matching creators to brand campaigns across platforms.",
      "Built go-to-market plans by advertiser vertical (beauty, fashion, retail, and lifestyle) and turned audience trend data into programming and campaigns.",
    ],
  },
  {
    title: "Marketing Manager",
    org: "Mercer",
    meta: "New York, NY · Jun 2010 – Jun 2012",
    blurb: null,
    bullets: [
      "Grew a single CHRO forum into a global portfolio of 50+ executive networks with domestic and international summits, owning agendas, speakers, and experience.",
      "Negotiated global vendor and venue contracts, cutting operating costs 50% while raising the quality of every event.",
    ],
  },
  {
    title: "Channel Marketing Manager",
    org: "Take-Two Interactive",
    meta: "New York, NY · May 2008 – Jun 2010",
    blurb: null,
    bullets: [
      "Led retail channel marketing across national retail partners, supporting $20M+ in product revenue.",
      "Ran launch campaigns across in-store, digital, trade, and events to drive presales, foot traffic, and sell-through, with ROI forecasting for every promotion.",
    ],
  },
];

const bring = [
  "Retail launch engine for Walmart and Target: store-level launch calendars, retail media, in-store and social working together, measured by sell-through per door.",
  "Gen Z creator and affiliate flywheel: product seeding, tiered affiliate and TikTok Shop programs, and the best creator content reused in paid and retail media.",
  "A lean team built to execute: the first in-house hires plus agency partners with clear briefs, budgets, and service levels.",
  "One dashboard from views to the register: sell-through, retail ROAS, creator cost per sale, and repeat purchase, reviewed weekly with the founders.",
];

const education = [
  {
    school: "The George Washington University School of Business",
    detail: "BBA, Concentration in Marketing · 2009 · GW Women in Business · Delta Sigma Pi",
  },
  { school: "The Marymount School of New York", detail: "Full Butler Scholarship · 2005" },
];

const proof = [
  { stat: "80M+", label: "monthly viewers, creator network" },
  { stat: "150+", label: "creator & publisher partners" },
  { stat: "$20M+", label: "national retail revenue" },
  { stat: "$200M+", label: "partner-influenced revenue" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const head = (docTitle, css) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${docTitle}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Playfair+Display:ital,wght@0,600;0,700;1,400;1,600;1,700&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
<style>
:root{--void:#080808;--obsidian:#111;--ash:#7A7A7A;--pearl:#F0F0EE;--white:#FAFAF8;--blush:#FFE0EC;--petal:#FFB5D0;--rose:#F58CAD;--carmine:#D94F7C;--lipstick:#B43259;
--display:"Bebas Neue",Impact,sans-serif;--serif:"Playfair Display",Georgia,serif;--body:"DM Sans",system-ui,sans-serif}
@page{size:Letter;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:var(--body);color:var(--void);background:#e9e7e4}
a{color:inherit;text-decoration:none}
.page{width:8.5in;min-height:11in;margin:0 auto;background:var(--white);position:relative;overflow:hidden}
@media screen{.page{margin:24px auto;box-shadow:0 10px 40px rgba(0,0,0,.18)}}
@media print{body{background:none}.page{margin:0;box-shadow:none;break-after:page}.page:last-child{break-after:auto}}
.side{background:var(--obsidian);color:var(--pearl)}
.name{font-family:var(--display);line-height:.86;color:var(--white)}
.name span{color:var(--petal)}
.script{font-family:var(--serif);font-style:italic;font-weight:600;color:var(--petal);line-height:1.3;margin-top:12px}
.side h4{font-size:8.5px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:var(--petal);margin:20px 0 8px}
.side p,.side li{font-size:9.4px;line-height:1.5;color:#d6d6d3}
.side ul{list-style:none}
.side li{padding:3px 0;border-bottom:1px solid #262626}
.side li:last-child{border:0}
.eyebrow{font-size:8.5px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:var(--carmine)}
.lede{font-family:var(--serif);font-style:italic;font-weight:600;color:var(--void);padding-left:12px;border-left:3px solid var(--petal)}
${css}
</style></head><body>`;

const roleHtml = (r) => `<div class="role">
  <div class="role-head"><h3>${esc(r.title)}</h3><span class="meta">${esc(r.meta)}</span></div>
  <p class="org">${esc(r.org)}</p>
  ${r.blurb ? `<p class="blurb">${esc(r.blurb)}</p>` : ""}
  <ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
</div>`;

const contactList = `<ul><li>${contact.location}</li><li>${contact.phone}</li><li>${contact.email}</li><li>${contact.linkedin}</li><li>${contact.site}</li></ul>`;

// ── Resume — editorial two-column with the obsidian sidebar ──
const resumeCss = `
.page{display:grid;grid-template-columns:2.45in 1fr}
.side{padding:.55in .32in .45in .4in}
.main{padding:.55in .5in .4in .42in}
.name{font-size:52px}
.script{font-size:14.5px}
.proof{display:grid;grid-template-columns:1fr 1fr;gap:10px 8px}
.proof div b{display:block;font-family:var(--display);font-weight:400;font-size:25px;color:var(--white);line-height:1}
.proof div span{font-size:8px;line-height:1.3;color:var(--ash);text-transform:uppercase;letter-spacing:.08em}
.edu b{display:block;font-weight:600;color:var(--white);font-size:9.4px}
.edu p{margin-bottom:8px}
.title{font-family:var(--display);font-size:22px;letter-spacing:.03em;margin-top:4px}
.lede{font-size:15.5px;line-height:1.3;margin-top:14px}
.summary{font-size:10.1px;line-height:1.62;color:#2a2a2a;margin-top:10px}
h2{font-family:var(--display);font-weight:400;font-size:21px;letter-spacing:.04em;margin:18px 0 4px;display:flex;align-items:center;gap:10px}
h2:after{content:"";flex:1;height:1px;background:var(--petal)}
.role{margin-top:10px;break-inside:avoid}
.role-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.role h3{font-family:var(--display);font-weight:400;font-size:16.5px;letter-spacing:.03em}
.meta{font-size:8.4px;color:var(--ash);white-space:nowrap;letter-spacing:.04em}
.org{font-family:var(--serif);font-style:italic;font-weight:600;font-size:11.5px;color:var(--lipstick);margin-top:-1px}
.blurb{font-size:9.3px;color:#555;line-height:1.5;margin-top:2px}
.role ul{margin:4px 0 0 13px}
.role li{font-size:9.6px;line-height:1.5;color:#222;margin-top:2px}
.role li::marker{color:var(--carmine)}
.foot{position:absolute;bottom:.28in;right:.5in;font-size:8px;color:var(--ash);letter-spacing:.14em;text-transform:uppercase}
`;

const resume =
  head("Mary Kate Parrish — Resume · Sel:pH Beauty", resumeCss) +
  `<div class="page"><aside class="side">
  <div class="name">Mary<br>Kate<br><span>Parrish</span></div>
  <p class="script">A builder, a thinker, a leader and, most of all, a doer.</p>
  <h4>Contact</h4>
  ${contactList}
  <h4>By the numbers</h4>
  <div class="proof">${proof.map((p) => `<div><b>${p.stat}</b><span>${p.label}</span></div>`).join("")}</div>
  <h4>Expertise</h4>
  <ul>${expertise.map((e) => `<li>${e}</li>`).join("")}</ul>
</aside><main class="main">
  <p class="eyebrow">Resume · Sel:pH Beauty</p>
  <p class="title">${title}</p>
  <p class="lede">I build beauty and consumer brands people find on their feed and buy on the shelf.</p>
  <p class="summary">${esc(summary)}</p>
  <h2>Experience</h2>
  ${roles.slice(0, 3).map(roleHtml).join("")}
</main><p class="foot">1 / 2</p></div>
<div class="page"><aside class="side">
  <div class="name" style="font-size:34px">MK<br><span>Parrish</span></div>
  <h4>Tools</h4>
  <p>${tools}</p>
  <h4>Education</h4>
  <div class="edu">${education.map((e) => `<p><b>${e.school}</b>${e.detail}</p>`).join("")}</div>
</aside><main class="main">
  <h2 style="margin-top:0">Experience, continued</h2>
  ${roles.slice(3).map(roleHtml).join("")}
  <h2>What I'd build at Sel:pH</h2>
  <div class="role"><ul>${bring.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>
  <p class="lede" style="margin-top:16px">Strategy is only worth something once it&rsquo;s in market.</p>
</main><p class="foot">2 / 2</p></div></body></html>`;

// ── Cover letter — one page on the same letterhead ──
const coverCss = `
.page{display:grid;grid-template-columns:2.1in 1fr}
.side{padding:.55in .3in .45in .38in}
.name{font-size:44px}
.script{font-size:13px}
.side li b{color:var(--white);font-weight:600}
.main{padding:.55in .58in .45in .5in}
.date{font-size:9.6px;color:var(--ash);margin-top:12px}
.to{font-size:10px;line-height:1.5;margin-top:8px;color:#222}
.headline{font-family:var(--display);font-size:30px;letter-spacing:.02em;line-height:.95;margin-top:16px}
.headline span{color:var(--carmine)}
.letter p{font-size:10.2px;line-height:1.62;color:#222;margin-top:10px}
.letter p.lede{font-size:14px;line-height:1.35;color:var(--void)}
.letter ul{margin:5px 0 0 14px}
.letter li{font-size:10px;line-height:1.52;color:#222;margin-top:3px}
.letter li::marker{color:var(--carmine)}
.letter b{font-weight:600}
.sign{margin-top:14px;font-size:10.2px;color:#222}
.sig{font-family:var(--serif);font-style:italic;font-weight:700;font-size:26px;color:var(--lipstick);margin-top:4px;line-height:1}
.signame{font-family:var(--display);font-size:15px;letter-spacing:.06em;margin-top:6px}
`;

const coverDate = "December 1, 2026";

const cover =
  head("Mary Kate Parrish — Cover Letter · Sel:pH Beauty", coverCss) +
  `<div class="page"><aside class="side">
  <div class="name">Mary<br>Kate<br><span>Parrish</span></div>
  <p class="script">A builder, a thinker, a leader and, most of all, a doer.</p>
  <h4>Contact</h4>
  ${contactList}
  <h4>By the numbers</h4>
  <ul>${proof.map((p) => `<li><b>${p.stat}</b> ${p.label}</li>`).join("")}</ul>
</aside><main class="main">
  <p class="eyebrow">Cover letter · Head of Marketing</p>
  <p class="date">${coverDate}</p>
  <p class="to">Ezra Aini, COO<br>Sel:pH Beauty</p>
  <h1 class="headline">Builder. Thinker. Leader. <span>Doer.</span></h1>
  <div class="letter">
    <p>Dear Ezra,</p>
    <p class="lede">You asked for someone who rolls up their sleeves and owns marketing from strategy through execution. That's how I've worked for nearly two decades, and I'd love to do it for Sel:pH as it grows across Walmart and Target.</p>
    <p><b>I know the audience.</b> At DEFY Media I led brand and monetization strategy for Clevver, a top digital destination for beauty, fashion and style, and for Smosh, then YouTube's #1 channel. I grew our creator network to 150+ partners and 80M+ monthly viewers, and launched multimillion-dollar branded programs with Sony, Warner Bros. and Google. Matching the right creators to the right brand moment is the work that reaches Gen Z.</p>
    <p><b>I know the shelf.</b> At Take-Two I led channel marketing across national retail partners, supporting $20M+ in product revenue through in-store, trade and launch campaigns. Most recently I ran national marketing for a manufacturer, building partner toolkits that drove sell-through without hand-holding. I've built my own consultancy too, so I'm used to working with no playbook and making the call.</p>
    <p>In my first 90 days I would:</p>
    <ul>
      <li><b>Build a retail launch engine.</b> Store-level calendars for Walmart and Target, with retail media, in-store and social pulling in the same direction.</li>
      <li><b>Start a creator and affiliate flywheel.</b> Seeding, tiered affiliates and TikTok Shop, with the best creator content reused in paid and retail media.</li>
      <li><b>Stand up a lean team.</b> The first in-house hires plus agencies with clear briefs, budgets and one dashboard tied to sell-through and ROI.</li>
    </ul>
    <p>I bring solutions, not just problems, and I'd welcome the chance to show you how I'd grow Sel:pH. More of my work is at <a href="https://${contact.site}" style="color:var(--lipstick);font-weight:600">${contact.site}</a>.</p>
  </div>
  <div class="sign">Warmly,<p class="sig">Mary Kate Parrish</p><p class="signame">Mary Kate Parrish</p></div>
</main></div></body></html>`;

const docs = [
  ["mk-parrish-resume-selph-head-of-marketing", resume],
  ["mk-parrish-cover-letter-selph-head-of-marketing", cover],
];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
for (const [name, html] of docs) {
  const htmlPath = path.join(outDir, `${name}.html`);
  writeFileSync(htmlPath, html);
  await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(outDir, `${name}.pdf`), format: "Letter", printBackground: true, preferCSSPageSize: true });
  console.log(`✓ ${name} (.html, .pdf)`);
}
await browser.close();
