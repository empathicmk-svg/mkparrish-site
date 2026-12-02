import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond, Jost } from "next/font/google";
import {
  BRAND,
  BUILT,
  CAREER,
  CLOSE,
  COMPANY,
  CONTENT,
  HERO,
  KPI_NOTE,
  KPIS,
  LEAKS,
  LONG_TERM,
  MARKET,
  MARKET_NOTE,
  MK,
  PARTNERS,
  POSITIONING,
  PROOF,
  PROOF_NOTE,
  ROADMAP,
  ROLE,
  SHORT_TERM,
  WEEK_ONE,
} from "./strategy";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--ot-serif" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--ot-sans" });

export const metadata: Metadata = {
  title: "Growth Strategy for Organized Therapy",
  description:
    "A short- and long-term growth plan for Organized Therapy in Lynbrook, NY: one front door, a content engine, a partner channel and packages, plus the marketing role MK Parrish would play.",
  alternates: { canonical: "/organized-therapy" },
  robots: { index: false, follow: false, nocache: true },
};

const DOCS = "/resumes/organized-therapy";

const css = `
.ot{--linen:${BRAND.linen};--cream:${BRAND.cream};--sand:${BRAND.sand};--sage:${BRAND.sage};--sage-deep:${BRAND.sageDeep};--forest:${BRAND.forest};--ink:${BRAND.ink};--clay:${BRAND.clay};--muted:${BRAND.muted};
  background:var(--linen);color:var(--ink);font-family:var(--ot-sans),system-ui,sans-serif;min-height:100vh}
.ot .ot-serif{font-family:var(--ot-serif),Georgia,serif}
.ot a{color:inherit}
.ot a:hover{color:var(--sage-deep)}
.ot .ot-card{border-radius:18px !important}
.ot .rounded-2xl{border-radius:1rem !important}
.ot .rounded-full,.ot .ot-btn{border-radius:9999px !important}
.ot .ot-eyebrow{font-size:.7rem;font-weight:500;letter-spacing:.28em;text-transform:uppercase;color:var(--sage-deep)}
.ot .ot-h2{font-family:var(--ot-serif),Georgia,serif;font-weight:600;font-size:clamp(2rem,4.6vw,3.1rem);line-height:1.05;color:var(--forest)}
.ot .ot-body{font-weight:300;font-size:1rem;line-height:1.75;color:#3b4239}
.ot .ot-card{background:#fff;border:1px solid var(--cream)}
.ot .ot-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.8rem 1.35rem;font-size:.8rem;font-weight:500;letter-spacing:.12em;text-transform:uppercase;transition:background .2s,color .2s}
.ot .ot-btn-primary{background:var(--forest);color:var(--linen);border:1px solid var(--forest);box-shadow:none}
.ot .ot-btn-primary:hover{background:var(--sage-deep);border-color:var(--sage-deep)}
.ot a.ot-btn-primary,.ot a.ot-btn-primary:hover{color:var(--linen)}
.ot a.ot-btn-ghost:hover{color:var(--forest)}
.ot .ot-btn-ghost{border:1px solid var(--sage);color:var(--forest)}
.ot .ot-btn-ghost:hover{background:var(--cream)}
.ot .ot-dark{background:var(--forest);color:var(--linen)}
.ot .ot-dark .ot-h2{color:var(--linen)}
.ot .ot-dark .ot-body{color:#d9dfd5}
.ot .ot-dark .ot-eyebrow{color:var(--sand)}
`;

function Section({ id, children, dark = false }: { id?: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <section id={id} className={dark ? "ot-dark" : undefined}>
      <div className="mx-auto max-w-5xl px-4 py-14 md:py-20">{children}</div>
    </section>
  );
}

export default function OrganizedTherapyPage() {
  return (
    <div className={`ot ${serif.variable} ${sans.variable}`}>
      <style>{css}</style>

      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 pt-6">
        <Link href="/" className="ot-eyebrow" style={{ color: BRAND.muted }}>
          ← MK Parrish
        </Link>
        <span className="ot-eyebrow text-right" style={{ color: BRAND.muted }}>
          Prepared for {COMPANY.name}
        </span>
      </header>

      <section>
        <div className="mx-auto max-w-5xl px-4 pb-14 pt-14 md:pb-20 md:pt-24">
          <p className="ot-serif text-2xl italic" style={{ color: BRAND.sageDeep }}>
            {COMPANY.name}
          </p>
          <p className="ot-eyebrow mt-6">{HERO.eyebrow}</p>
          <h1 className="ot-serif mt-4 max-w-4xl" style={{ fontWeight: 600, fontSize: "clamp(2.6rem, 7vw, 5.2rem)", lineHeight: 1, color: BRAND.forest }}>
            {HERO.title}
          </h1>
          <p className="ot-body mt-6 max-w-2xl text-lg">{HERO.lede}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a className="ot-btn ot-btn-primary" href={`${DOCS}/organized-therapy-growth-deck.pdf`}>
              Pitch deck · PDF
            </a>
            <a className="ot-btn ot-btn-ghost" href={`${DOCS}/mk-parrish-cover-letter-organized-therapy.pdf`}>
              Cover letter
            </a>
            <a className="ot-btn ot-btn-ghost" href={`${DOCS}/mk-parrish-resume-organized-therapy-signature.pdf`}>
              Resume
            </a>
          </div>
        </div>
      </section>

      <Section dark>
        <p className="ot-eyebrow">What you&apos;ve already built</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {PROOF.map((p) => (
            <div key={p.label}>
              <p className="ot-serif text-5xl" style={{ fontWeight: 600, color: BRAND.sand }}>
                {p.stat}
              </p>
              <p className="mt-2 text-sm font-medium uppercase tracking-[0.14em]">{p.label}</p>
              <p className="ot-body mt-2 text-sm">{p.desc}</p>
            </div>
          ))}
        </div>
        <p className="ot-serif mt-10 max-w-3xl text-2xl italic" style={{ color: BRAND.linen }}>
          {PROOF_NOTE}
        </p>
      </Section>

      <Section>
        <p className="ot-eyebrow">The opportunity</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {MARKET.map((m) => (
            <div key={m.label} className="ot-card p-6">
              <p className="ot-serif text-5xl" style={{ fontWeight: 600, color: BRAND.sageDeep }}>
                {m.stat}
              </p>
              <h3 className="mt-2 text-sm font-medium uppercase tracking-[0.14em]">{m.label}</h3>
              <p className="ot-body mt-2 text-sm">{m.desc}</p>
            </div>
          ))}
        </div>
        <p className="ot-body mt-6 max-w-3xl">{MARKET_NOTE}</p>
      </Section>

      <Section>
        <h2 className="ot-h2">Where growth is leaking today.</h2>
        <p className="ot-body mt-3 max-w-3xl">
          From what Organized Therapy&apos;s public listings show. None of these are hard fixes, and each one is on the 90-day plan.
        </p>
        <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {LEAKS.map((l, i) => (
            <div key={l.title} className="border-t pt-5" style={{ borderColor: BRAND.sand }}>
              <p className="text-xs font-medium" style={{ color: BRAND.clay }}>
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="ot-serif mt-1 text-3xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                {l.title}
              </h3>
              <p className="ot-body mt-2">{l.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="ot-card p-8 md:p-12" style={{ background: BRAND.cream, borderColor: BRAND.sand }}>
          <p className="ot-eyebrow">The position</p>
          <p className="ot-serif mt-3 text-5xl italic md:text-6xl" style={{ fontWeight: 600, color: BRAND.forest }}>
            {POSITIONING.line}
          </p>
          <p className="ot-body mt-5 max-w-3xl">{POSITIONING.support}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {POSITIONING.pillars.map((p) => (
              <div key={p.title}>
                <h3 className="ot-serif text-2xl" style={{ fontWeight: 700, color: BRAND.sageDeep }}>
                  {p.title}
                </h3>
                <p className="ot-body mt-1 text-sm">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="short-term">
        <p className="ot-eyebrow">Short term</p>
        <h2 className="ot-h2 mt-2">The first 90 days.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {SHORT_TERM.map((p) => (
            <div key={p.phase} className="ot-card p-6">
              <p className="ot-eyebrow">{p.phase}</p>
              <h3 className="ot-serif mt-1 text-3xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                {p.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {p.items.map((item) => (
                  <li key={item} className="ot-body text-sm">
                    <span style={{ color: BRAND.sage }}>● </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section dark>
        <p className="ot-eyebrow">The content engine</p>
        <h2 className="ot-h2 mt-2">Every job becomes marketing.</h2>
        <p className="ot-body mt-4 max-w-3xl">{CONTENT.intro}</p>
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2 md:grid-cols-4" style={{ background: BRAND.sageDeep }}>
          {CONTENT.steps.map((s, i) => (
            <div key={s.k} className="p-6" style={{ background: BRAND.forest }}>
              <p className="text-xs" style={{ color: BRAND.sand }}>
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="ot-serif mt-1 text-3xl" style={{ fontWeight: 600 }}>
                {s.k}
              </p>
              <p className="ot-body mt-2 text-sm">{s.v}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-5">
          {CONTENT.pillars.map((p) => (
            <div key={p.title}>
              <h3 className="ot-serif text-2xl" style={{ fontWeight: 600, color: BRAND.sand }}>
                {p.title}
              </h3>
              <p className="ot-body mt-1 text-sm">{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          {CONTENT.cadence.map(([n, l]) => (
            <p key={l} className="text-sm">
              <span className="ot-serif mr-2 text-3xl" style={{ fontWeight: 600, color: BRAND.sand }}>
                {n}
              </span>
              {l}
            </p>
          ))}
        </div>
      </Section>

      <Section>
        <p className="ot-eyebrow">The partner channel</p>
        <h2 className="ot-h2 mt-2">Be there before the boxes are packed.</h2>
        <p className="ot-body mt-4 max-w-3xl">{PARTNERS.intro}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {PARTNERS.list.map((p) => (
            <div key={p.who} className="ot-card p-6">
              <p className="ot-eyebrow">{p.who}</p>
              <h3 className="ot-serif mt-1 text-3xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                {p.offer}
              </h3>
              <p className="ot-body mt-2 text-sm">{p.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="long-term">
        <p className="ot-eyebrow">Long term</p>
        <h2 className="ot-h2 mt-2">From busy to built to last.</h2>
        <div className="mt-8 space-y-px overflow-hidden rounded-2xl" style={{ background: BRAND.sand }}>
          {LONG_TERM.map((l) => (
            <div key={l.title} className="grid gap-2 bg-white p-6 md:grid-cols-[10rem_1fr] md:gap-8">
              <p className="ot-eyebrow pt-1">{l.horizon}</p>
              <div>
                <h3 className="ot-serif text-3xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                  {l.title}
                </h3>
                <p className="ot-body mt-2 text-sm">{l.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-5">
          {ROADMAP.map((r, i) => (
            <div key={r.q} className="relative pt-6">
              <div className="absolute left-0 right-0 top-2 h-px" style={{ background: BRAND.sand }} />
              <div
                className="absolute left-0 top-0 h-4 w-4 rounded-full"
                style={{ background: i === 0 ? BRAND.forest : BRAND.sage, boxShadow: `0 0 0 4px ${BRAND.linen}` }}
              />
              <p className="ot-eyebrow mt-2">{r.q}</p>
              <p className="ot-serif mt-1 text-2xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                {r.title}
              </p>
              <p className="ot-body mt-1 text-sm">{r.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <p className="ot-eyebrow">What I&apos;d report every Monday</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {KPIS.map(([k, v]) => (
            <div key={k} className="ot-card p-6">
              <h3 className="ot-serif text-2xl" style={{ fontWeight: 600, color: BRAND.forest }}>
                {k}
              </h3>
              <p className="ot-body mt-1 text-sm">{v}</p>
            </div>
          ))}
        </div>
        <p className="ot-body mt-5 max-w-3xl text-sm" style={{ color: BRAND.muted }}>
          {KPI_NOTE}
        </p>
      </Section>

      <Section dark>
        <p className="ot-eyebrow">My role</p>
        <h2 className="ot-h2 mt-2">Marketing and growth, with my hands in the work.</h2>
        <p className="ot-body mt-4 max-w-3xl">{ROLE.desc}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {ROLE.owns.map((o) => (
            <div key={o.k} className="border-t pt-5" style={{ borderColor: BRAND.sageDeep }}>
              <p className="ot-eyebrow">{o.k}</p>
              <h3 className="ot-serif mt-1 text-2xl" style={{ fontWeight: 600 }}>
                {o.title}
              </h3>
              <p className="ot-body mt-2 text-sm">{o.desc}</p>
            </div>
          ))}
        </div>
        <p className="ot-eyebrow mt-12">Three ways to work together</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {ROLE.options.map((o, i) => (
            <div key={o.title} className="rounded-2xl p-6" style={{ border: `1px solid ${BRAND.sageDeep}` }}>
              <p className="text-xs" style={{ color: BRAND.sand }}>
                Option {String.fromCharCode(65 + i)}
              </p>
              <h3 className="ot-serif mt-1 text-2xl" style={{ fontWeight: 600 }}>
                {o.title}
              </h3>
              <p className="ot-body mt-2 text-sm">{o.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <p className="ot-eyebrow">Proof: I&apos;ve already built this</p>
        <div className="mt-6 divide-y border-y" style={{ borderColor: BRAND.sand }}>
          {[...BUILT, ...CAREER].map((f) => (
            <div key={f.from} className="grid gap-2 py-5 md:grid-cols-[18rem_1fr] md:gap-8" style={{ borderColor: BRAND.sand }}>
              <p className="ot-serif text-xl" style={{ fontWeight: 700, color: BRAND.sageDeep }}>
                {f.from}
              </p>
              <p className="ot-body">{f.to}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="ot-card p-8 md:p-12">
          <p className="ot-eyebrow">Week one</p>
          <ol className="mt-4 grid gap-4 md:grid-cols-2">
            {WEEK_ONE.map((w, i) => (
              <li key={w} className="flex gap-4">
                <span className="ot-serif text-3xl" style={{ fontWeight: 600, color: BRAND.sage, lineHeight: 1 }}>
                  {i + 1}
                </span>
                <span className="ot-body">{w}</span>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <section className="mx-auto max-w-5xl px-4 pb-24 pt-6 text-center">
        <p className="ot-serif text-3xl italic md:text-4xl" style={{ fontWeight: 600, color: BRAND.forest }}>
          {CLOSE}
        </p>
        <p className="ot-serif mt-8 text-3xl" style={{ fontWeight: 700, color: BRAND.ink }}>
          {MK.name}
        </p>
        <p className="ot-body mt-2 text-sm">
          <a href={`mailto:${MK.email}`} className="underline underline-offset-4">
            {MK.email}
          </a>
          {" · "}
          <a href={`tel:${MK.tel}`} className="underline underline-offset-4">
            {MK.phone}
          </a>
          {" · "}
          <a href={`https://${MK.linkedin}`} className="underline underline-offset-4">
            {MK.linkedin}
          </a>
        </p>
      </section>
    </div>
  );
}
