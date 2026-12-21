import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/app/components/home/Reveal";
import { SITE_URL } from "@/app/lib/config";
import AppPreview from "./AppPreview";
import { APP_FEATURES, CHAPTERS, OFFERS, PILLARS, QUOTES, SUBTITLE, TITLE } from "./content";
import "./one-day.css";

const URL = `${SITE_URL}/one-day-at-a-time`;

export const metadata: Metadata = {
  title: `${TITLE}: A Love and Health Book and App for Couples by MK Parrish`,
  description:
    "One Day at a Time is a love and health book for couples, written as a single day together, hour by hour, with a shared app for a five-minute daily check-in. By MK Parrish.",
  alternates: { canonical: URL },
  openGraph: {
    title: `${TITLE} · MK Parrish`,
    description: "You don't have to fix the whole relationship. You have to love each other today. A book and an app for two.",
    url: URL,
    type: "website",
  },
};

const STATEMENT = ["You don't have to", "fix the whole relationship.", "You have to love", "each other today."];

export default function OneDayAtATimePage() {
  return (
    <div className="odt">
      {/* ── HERO: a sunrise in the dark ── */}
      <section className="odt-hero" aria-labelledby="odt-title">
        <div className="odt-hero-sun" aria-hidden="true" />
        <div className="odt-hero-sun odt-hero-sun-two" aria-hidden="true" />
        <div className="odt-hero-horizon" aria-hidden="true" />
        <div className="odt-grain" aria-hidden="true" />

        <div className="odt-hero-inner">
          <p className="odt-kicker">A book and an app for two, by MK Parrish</p>
          <h1 id="odt-title" className="odt-title">
            <span className="odt-title-line" style={{ animationDelay: "200ms" }}>One Day</span>
            <span className="odt-title-line odt-title-pink" style={{ animationDelay: "650ms" }}>At a Time</span>
          </h1>
          <p className="odt-hero-sub">Love isn&rsquo;t a grand gesture. It&rsquo;s a Tuesday.</p>
          <p className="odt-hero-body">{SUBTITLE}</p>
          <div className="odt-cta-row">
            <a href="#odt-offers" className="odt-btn odt-btn-solid">Reserve your copies</a>
            <Link href="/one-day-at-a-time/app" className="odt-btn odt-btn-ghost">Open the app</Link>
          </div>
        </div>

        <a href="#odt-statement" className="odt-scroll" aria-label="Scroll to begin">
          <span />
        </a>
      </section>

      {/* ── STATEMENT: the whole book in four lines ── */}
      <section id="odt-statement" className="odt-statement" aria-label="The premise">
        {STATEMENT.map((line, i) => (
          <Reveal key={line} delay={i * 180} className={`odt-statement-line ${i % 2 ? "odt-statement-pink" : ""}`}>
            {line}
          </Reveal>
        ))}
        <Reveal delay={800} className="odt-statement-coda">
          Then do it again tomorrow, together.
        </Reveal>
      </section>

      {/* ── THE BOOK ── */}
      <section className="odt-section odt-book" aria-labelledby="odt-book-title">
        <div className="odt-book-grid">
          <Reveal className="odt-cover-wrap">
            <div className="odt-cover" role="img" aria-label={`${TITLE} book cover`}>
              <div className="odt-cover-sun" />
              <div className="odt-cover-sun odt-cover-sun-two" />
              <div className="odt-cover-line" />
              <p className="odt-cover-author">MK Parrish</p>
              <p className="odt-cover-title">
                One Day
                <br />
                <span>At a Time</span>
              </p>
              <p className="odt-cover-sub">a book for two people loving each other well</p>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="odt-eyebrow">The book</p>
              <h2 id="odt-book-title" className="odt-h2">
                Twelve chapters.
                <br />
                <em>One day, together.</em>
              </h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="odt-lede">
                Most relationship advice asks you to overhaul everything by the weekend. This book asks for one day.
                It is written hour by hour, from waking up next to each other to the moment you both put the phones
                down, with one small, kind, doable thing to do for each other in every hour.
              </p>
              <p className="odt-lede">
                It&rsquo;s about getting healthy side by side, loving without losing yourselves, and the quiet discipline
                of coming back to each other. Read it aloud, read it apart, or live it one hour at a time.
              </p>
            </Reveal>
          </div>
        </div>

        {/* The day, hour by hour */}
        <ol className="odt-timeline" aria-label="Chapters">
          {CHAPTERS.map((c, i) => (
            <Reveal as="li" key={c.time} delay={(i % 3) * 120} className="odt-hour">
              <span className="odt-hour-time">{c.time}</span>
              <span className="odt-hour-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="odt-hour-title">{c.title}</h3>
              <p className="odt-hour-text">{c.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ── QUOTE: one line, enormous ── */}
      <section className="odt-quote" aria-label="From MK's books">
        <div className="odt-quote-glow" aria-hidden="true" />
        <Reveal>
          <blockquote>
            <p>&ldquo;{QUOTES[0].line}&rdquo;</p>
            <cite>MK Parrish, {QUOTES[0].from}</cite>
          </blockquote>
        </Reveal>
      </section>

      {/* ── THE FOUR KINDNESSES ── */}
      <section className="odt-section" aria-labelledby="odt-pillars-title">
        <Reveal>
          <p className="odt-eyebrow">What you practice, as a pair</p>
          <h2 id="odt-pillars-title" className="odt-h2">
            The four <em>kindnesses.</em>
          </h2>
        </Reveal>
        <div className="odt-pillars">
          {PILLARS.map((p, i) => (
            <Reveal key={p.word} delay={i * 140} className="odt-pillar">
              <span className="odt-pillar-num" aria-hidden="true">0{i + 1}</span>
              <h3 className="odt-pillar-word">{p.word}</h3>
              <p className="odt-pillar-line">{p.line}</p>
              <p className="odt-pillar-text">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── THE APP ── */}
      <section id="odt-app" className="odt-section odt-app" aria-labelledby="odt-app-title">
        <div className="odt-app-grid">
          <div>
            <Reveal>
              <p className="odt-eyebrow">The app for two</p>
              <h2 id="odt-app-title" className="odt-h2">
                The book, <em>in both your pockets.</em>
              </h2>
              <p className="odt-lede">
                Five kindnesses each, every day. Check off yours, watch theirs, and see two suns come up together.
                This preview works: put in your names, try it, and it will remember today in this browser.
              </p>
              <Link href="/one-day-at-a-time/app" className="odt-btn odt-btn-solid odt-app-open">
                Open the full app
              </Link>
            </Reveal>
            <ul className="odt-features">
              {APP_FEATURES.map((f, i) => (
                <Reveal as="li" key={f.title} delay={i * 120} className="odt-feature">
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
          <Reveal delay={200} className="odt-phone-wrap">
            <AppPreview />
          </Reveal>
        </div>
      </section>

      {/* ── MORE OF MK'S LINES ── */}
      <section className="odt-marquee" aria-label="More lines from MK's books">
        <div className="odt-marquee-track">
          {[...QUOTES.slice(1), ...QUOTES.slice(1)].map((q, i) => (
            <p key={i} aria-hidden={i >= QUOTES.length - 1}>
              <span>&ldquo;{q.line}&rdquo;</span>
              <em>{q.from}</em>
            </p>
          ))}
        </div>
      </section>

      {/* ── OFFERS ── */}
      <section id="odt-offers" className="odt-section" aria-labelledby="odt-offers-title">
        <Reveal>
          <p className="odt-eyebrow">Reserve yours</p>
          <h2 id="odt-offers-title" className="odt-h2">
            Start <em>today, together.</em>
          </h2>
          <p className="odt-lede">Reserve yours now and MK will send your links the moment they&rsquo;re ready.</p>
        </Reveal>
        <div className="odt-offers">
          {OFFERS.map((o, i) => (
            <Reveal key={o.id} delay={i * 140} className={`odt-offer ${o.featured ? "odt-offer-featured" : ""}`}>
              {o.featured && <span className="odt-offer-badge">Most loved</span>}
              <h3 className="odt-offer-name">{o.name}</h3>
              <p className="odt-offer-price">{o.price}</p>
              <p className="odt-offer-note">{o.note}</p>
              <ul>
                {o.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <a href={o.href} className={`odt-btn ${o.featured ? "odt-btn-solid" : "odt-btn-ghost"}`}>
                {o.cta}
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── FINALE ── */}
      <section className="odt-finale" aria-label="Closing">
        <div className="odt-finale-moon" aria-hidden="true" />
        <div className="odt-finale-moon odt-finale-moon-two" aria-hidden="true" />
        <Reveal>
          <p className="odt-finale-time">11:59 PM</p>
          <p className="odt-finale-line">
            You loved each other today.
            <br />
            <em>Tomorrow can wait.</em>
          </p>
          <a href="#odt-offers" className="odt-btn odt-btn-solid">Reserve your copies</a>
        </Reveal>
        <p className="odt-care">
          This book and app are about everyday care between partners, not medical treatment or therapy. If a
          relationship ever feels unsafe, the National Domestic Violence Hotline is free and confidential at{" "}
          <a href="tel:18007997233">1-800-799-7233</a>, or text START to 88788. If you&rsquo;re struggling, you can
          call or text <a href="tel:988">988</a> any time to reach the Suicide &amp; Crisis Lifeline.
        </p>
      </section>
    </div>
  );
}
