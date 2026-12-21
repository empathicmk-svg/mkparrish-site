"use client";

import { useEffect, useMemo, useState } from "react";

const LEAK_MAP = "/downloads/homepage-leak-map.pdf";
const FREE_CHAPTER = "/downloads/ebooks/rebecoming-sample.pdf";
const COSMOS_KIT = "/downloads/ebooks/the-cosmos-starter-kit.pdf";
const STORAGE_KEY = "mkp_lead_capture_status";
const DISMISS_DAYS = 7;

type Variant = "business" | "rebecoming" | "cosmos";

// The popup adapts to the page: the Homepage Leak Map (a business offer) by
// default, the Cosmos free guide on /cosmos, and the REBECOMING first chapter
// only on the book and writing pages.
const WRITING_PATHS = ["/shop", "/writing", "/margins", "/between-the-lines", "/next-chapter", "/posts"];

function variantForPath(pathname: string): Variant {
  if (pathname.startsWith("/cosmos")) return "cosmos";
  if (WRITING_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"))) return "rebecoming";
  return "business";
}

const LEAK_POINTS = [
  { num: "01", label: "Hero", text: "Does a stranger know what you sell in five seconds?" },
  { num: "02", label: "Offer path", text: "Is there one obvious next step, or six competing ones?" },
  { num: "03", label: "Proof", text: "Is trust placed where the doubt actually shows up?" },
  { num: "04", label: "CTA", text: "Does the button ask for a commitment the visitor is ready to make?" },
  { num: "05", label: "Capture", text: "What happens to the visitor who isn't ready yet?" },
];

const VARIANTS: Record<Variant, {
  cover: string | null;
  coverAlt: string;
  eyebrow: string;
  titleTop: string;
  titleAccent: string;
  productLine: string;
  blurb: string;
  bullets: string[];
  submitLabel: string;
  footnote: string;
  download: string;
  successTitle: [string, string];
  successSub: { emailed: string; fallback: string };
  successRead: string;
  crossEyebrow: string;
  crossText: string;
  crossHref: string;
  crossCta: string;
  requestBody: (email: string, source: string) => Record<string, string>;
}> = {
  business: {
    cover: null,
    coverAlt: "",
    eyebrow: "Websites · Marketing · Free Diagnostic",
    titleTop: "Find where your site",
    titleAccent: "leaks leads.",
    productLine: "The Homepage Leak Map",
    blurb:
      "Nine places a homepage loses trust, momentum, or money before a visitor ever books. It's the same pass I run before I redesign a client's site. Enter your email and I'll send it over.",
    bullets: [
      "Instant PDF download after signup.",
      "Covers the hero, offer path, proof, CTA, and lead capture.",
      "Occasional notes on websites, conversion, and marketing. No spam.",
    ],
    submitLabel: "Send Me the Leak Map →",
    footnote: "One email with your free diagnostic. Unsubscribe any time.",
    download: LEAK_MAP,
    successTitle: ["Your leak map", "is ready."],
    successSub: {
      emailed: "It's on its way to your inbox, and you can open it right now.",
      fallback: "Email delivery isn't connected right now, but the leak map is ready below.",
    },
    successRead: "Open the Leak Map →",
    crossEyebrow: "Want me to run it for you?",
    crossText: "The $97 Positioning Audit: a recorded teardown of your site, a written scorecard, and your three highest-priority fixes within 48 hours.",
    crossHref: "/audit",
    crossCta: "See the $97 Audit →",
    requestBody: (email, source) => ({ email, magnet: "homepage-leak-map", source }),
  },
  rebecoming: {
    cover: "/downloads/covers/rebecoming-cover.jpg",
    coverAlt: "REBECOMING: From Fear to Faith book cover",
    eyebrow: "Rewrite Your Story · Free First Chapter",
    titleTop: "Read the first",
    titleAccent: "chapter free.",
    productLine: "REBECOMING: From Fear to Faith",
    blurb:
      "A memoir about losing your fear without losing yourself. You are not starting over. You are rebecoming. Enter your email and I'll send the opening chapter.",
    bullets: [
      "Immediate chapter access after signup.",
      "A direct inbox copy when email delivery is available.",
      "Occasional field notes on voice, faith, work, and rebuilding. No spam.",
    ],
    submitLabel: "Send Me Chapter One →",
    footnote:
      "One email with your free chapter. A portion of every book sale is donated to my local parish. Unsubscribe any time.",
    download: FREE_CHAPTER,
    successTitle: ["Chapter one", "is yours."],
    successSub: {
      emailed: "It is on its way to your inbox, and you can start reading right now.",
      fallback: "Email delivery is not connected right now, but the chapter is ready below.",
    },
    successRead: "Read Chapter One →",
    crossEyebrow: "Don't want to wait?",
    crossText: "Read the whole story now - instant ebook or a paperback shipped to your door.",
    crossHref: "/rebecoming",
    crossCta: "Get the Full Book →",
    requestBody: (email, source) => ({ email, offer: "rebecoming-sample", source }),
  },
  cosmos: {
    cover: "/downloads/covers/the-cosmos-starter-kit-cover.jpg",
    coverAlt: "The Cosmos Starter Kit cover",
    eyebrow: "Cosmos · Free Field Guide",
    titleTop: "Read your",
    titleAccent: "chart free.",
    productLine: "The Cosmos Starter Kit",
    blurb:
      "Numerology & astrology, read like a mirror: your life-path number, your Big Three, angel numbers, and personal-year timing. Enter your email and I'll send the free guide.",
    bullets: [
      "Instant download after signup — PDF + EPUB.",
      "A direct inbox copy when email delivery is available.",
      "Occasional field notes on the Cosmos line and the work. No spam.",
    ],
    submitLabel: "Send Me the Kit →",
    footnote: "One email with your free guide. Read like a mirror, not a fortune. Unsubscribe any time.",
    download: COSMOS_KIT,
    successTitle: ["Your kit", "is ready."],
    successSub: {
      emailed: "It is on its way to your inbox, and you can start reading right now.",
      fallback: "Email delivery is not connected right now, but the guide is ready below.",
    },
    successRead: "Read the Kit →",
    crossEyebrow: "Want the full method?",
    crossText: "Turn insight into action — the whole manifestation line in one bundle.",
    crossHref: "/shop/the-manifestation-vault",
    crossCta: "Get the Vault →",
    requestBody: (email, source) => ({ email, magnet: "the-cosmos-starter-kit", source }),
  },
};

function getDaysFromNow(days: number) {
  return Date.now() + days * 24 * 60 * 60 * 1000;
}

function shouldSuppressPopup() {
  if (typeof window === "undefined") return true;

  const pathname = window.location.pathname;
  const suppressedPaths = ["/rebecoming", "/one-day-at-a-time", "/services", "/contact", "/book", "/order-confirmed", "/checkout"];
  if (suppressedPaths.some((path) => pathname.startsWith(path))) return true;

  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return false;

  try {
    const status = JSON.parse(saved) as { expiresAt?: number; submitted?: boolean };
    if (status.submitted) return true;
    if (status.expiresAt && status.expiresAt > Date.now()) return true;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return false;
}

function rememberPopup(status: "dismissed" | "submitted") {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      status,
      submitted: status === "submitted",
      expiresAt: status === "submitted" ? getDaysFromNow(365) : getDaysFromNow(DISMISS_DAYS),
    }),
  );
}

export default function LeadCapture() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [closing, setClosing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailed, setEmailed] = useState(false);
  const [variant, setVariant] = useState<Variant>("business");
  const v = VARIANTS[variant];
  const [downloadUrl, setDownloadUrl] = useState(LEAK_MAP);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const next = variantForPath(window.location.pathname);
    setVariant(next);
    setDownloadUrl(VARIANTS[next].download);
  }, []);

  const pageSource = useMemo(() => {
    if (typeof window === "undefined") return "popup";
    return `popup:${window.location.pathname}`;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || shouldSuppressPopup()) return;

    let hasOpened = false;
    const openOnce = () => {
      if (hasOpened || shouldSuppressPopup()) return;
      hasOpened = true;
      setVisible(true);
    };

    const timer = window.setTimeout(openOnce, 12000);

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = (window.scrollY / scrollable) * 100;
      if (pct >= 45) openOnce();
    };

    const onMouseOut = (event: MouseEvent) => {
      if (window.innerWidth < 900) return;
      if (event.clientY <= 0) openOnce();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onMouseOut);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  function dismiss() {
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
      setClosing(false);
      rememberPopup("dismissed");
    }, 350);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v.requestBody(cleanEmail, pageSource)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "failed");

      if (typeof data.download === "string" && data.download) {
        setDownloadUrl(data.download);
      } else if (typeof data.checklist === "string" && data.checklist) {
        setDownloadUrl(data.checklist);
      }
      setEmailed(Boolean(data.emailed));
      setSubmitted(true);
      rememberPopup("submitted");
    } catch (err) {
      setError(err instanceof Error && err.message !== "failed"
        ? err.message
        : "Something went wrong. You can still open the download below, then try your email again.");
    } finally {
      setLoading(false);
    }
  }

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9000] flex items-center justify-center p-6"
      style={{
        background: "rgba(8,8,8,0.85)",
        backdropFilter: "blur(8px)",
        opacity: closing ? 0 : 1,
        transition: "opacity 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-capture-title"
    >
      <div
        className="relative grid w-full max-w-[860px] overflow-hidden border border-graphite bg-void md:grid-cols-[0.85fr_1fr]"
        style={{
          transform: closing ? "translateY(20px) scale(0.97)" : "translateY(0) scale(1)",
          transition: "transform 0.35s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div className="absolute inset-x-0 top-0 z-10 h-px bg-petal" />

        <button
          onClick={dismiss}
          className="absolute right-4 top-4 z-20 font-body text-sm text-ash transition hover:text-pearl"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="relative hidden items-center justify-center bg-carbon p-8 md:flex">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(242,175,198,0.18),transparent_70%)]" />
          {v.cover ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={v.cover}
              alt={v.coverAlt}
              width={1600}
              height={2560}
              className="relative aspect-[5/8] w-full max-w-[240px] border border-graphite/70 object-cover shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
            />
          ) : (
            <div className="relative w-full max-w-[320px] border border-graphite/70 bg-void/80 shadow-[0_20px_60px_rgba(0,0,0,0.6)]" aria-hidden="true">
              <div className="flex items-center gap-1.5 border-b border-graphite px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-graphite" />
                <span className="h-2 w-2 rounded-full bg-graphite" />
                <span className="h-2 w-2 rounded-full bg-petal/70" />
                <span className="ml-3 font-mono text-[0.6rem] text-iron">yoursite.com</span>
              </div>
              <ul className="divide-y divide-graphite">
                {LEAK_POINTS.map((point) => (
                  <li key={point.num} className="flex gap-3 px-4 py-3">
                    <span className="font-display text-lg leading-none text-petal">{point.num}</span>
                    <div>
                      <p className="font-body text-[0.58rem] font-bold uppercase tracking-[0.22em] text-pearl">{point.label}</p>
                      <p className="mt-1 font-body text-[0.7rem] font-light leading-5 text-smoke">{point.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="border-t border-graphite px-4 py-3 font-body text-[0.58rem] font-bold uppercase tracking-[0.22em] text-iron">
                + 4 more in the full map
              </p>
            </div>
          )}
        </div>

        <div className="p-8 md:p-10">
          {!submitted ? (
            <>
              <p className="mb-4 font-body text-[0.6rem] font-bold uppercase tracking-[0.35em] text-petal">
                {v.eyebrow}
              </p>
              <h2
                id="lead-capture-title"
                className="font-display uppercase leading-[0.9] tracking-[0.02em] text-white"
                style={{ fontSize: "clamp(1.9rem, 5vw, 2.8rem)" }}
              >
                {v.titleTop}<br /><span className="text-petal">{v.titleAccent}</span>
              </h2>
              <p className="mt-4 font-display uppercase leading-none tracking-[0.03em] text-petal" style={{ fontSize: "1.5rem" }}>
                {v.productLine}
              </p>
              <p className="mt-3 font-body text-base font-light leading-7 text-smoke">
                {v.blurb}
              </p>
              <ul className="mt-5 space-y-2 font-body text-xs leading-5 text-smoke">
                {v.bullets.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
                <label className="sr-only" htmlFor="lead-email">Email address</label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-graphite bg-carbon px-5 py-4 font-body text-sm text-pearl placeholder:text-iron transition-colors duration-200 focus:border-petal focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-4 font-body text-[0.8rem] font-bold uppercase tracking-[0.2em] text-void disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Sending…" : v.submitLabel}
                </button>
              </form>
              {error && <p className="mt-3 font-body text-[0.7rem] leading-5 text-petal" aria-live="polite">{error}</p>}
              {error && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex font-body text-[0.72rem] font-bold uppercase tracking-[0.18em] text-petal underline underline-offset-4"
                >
                  Read without waiting →
                </a>
              )}
              <p className="mt-4 font-body text-[0.65rem] leading-5 text-iron">
                {v.footnote}
              </p>
            </>
          ) : (
            <div className="py-2" aria-live="polite">
              <p className="font-display text-4xl uppercase leading-none tracking-[0.02em] text-petal">
                {v.successTitle[0]}<br />{v.successTitle[1]}
              </p>
              <p className="mt-5 font-serif text-base italic leading-7 text-smoke">
                {emailed ? v.successSub.emailed : v.successSub.fallback}
              </p>

              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center border border-graphite py-4 font-body text-[0.78rem] font-bold uppercase tracking-[0.2em] text-pearl transition-colors hover:border-petal hover:text-petal"
              >
                {v.successRead}
              </a>

              <div className="mt-6 border-t border-graphite pt-6">
                <p className="font-body text-[0.6rem] font-bold uppercase tracking-[0.25em] text-petal">
                  {v.crossEyebrow}
                </p>
                <p className="mt-2 font-body text-sm font-light leading-6 text-smoke">
                  {v.crossText}
                </p>
                <a
                  href={v.crossHref}
                  onClick={() => setTimeout(dismiss, 300)}
                  className="btn-primary mt-4 inline-flex w-full items-center justify-center py-4 font-body text-[0.8rem] font-bold uppercase tracking-[0.2em] text-void"
                >
                  {v.crossCta}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
