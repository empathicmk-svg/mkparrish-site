import { useId } from "react";
import type { TileKind } from "../lib/schema";

// Flat editorial illustrations for the vision board, drawn in the MK palette.
// Tiles alternate between three tones so a board reads as one composed
// spread rather than eight random colours:
//   light: blush to petal, obsidian forms
//   rose:  petal to carmine, blush forms
//   deep:  obsidian to lipstick, petal forms

type Tone = "light" | "rose" | "deep";

const TONE: Record<TileKind, Tone> = {
  home: "light",
  heart: "deep",
  body: "rose",
  style: "deep",
  career: "light",
  car: "deep",
  grow: "rose",
  money: "light",
};

/** Background gradient (top-left to bottom-right) and the four form colours. */
const PALETTE: Record<Tone, { bg: [string, string, string]; B: string; P: string; R: string; V: string; glow: string }> = {
  light: { bg: ["#FFF1F6", "#FFD3E3", "#F7A3C0"], B: "#111111", P: "#2C2C2C", R: "#D94F7C", V: "#FAFAF8", glow: "#FFFFFF" },
  rose: { bg: ["#FFC2D7", "#F58CAD", "#B43259"], B: "#FFF1F6", P: "#FFD3E3", R: "#111111", V: "#5C1A2E", glow: "#FFE0EC" },
  deep: { bg: ["#1A1A1A", "#3A1220", "#B43259"], B: "#FFE0EC", P: "#FFB5D0", R: "#F58CAD", V: "#111111", glow: "#F58CAD" },
};

function Shapes({ k }: { k: TileKind }) {
  const { B, P, R, V } = PALETTE[TONE[k]];
  switch (k) {
    case "home":
      return (
        <>
          <path d="M60 150 L140 80 L220 150 V230 H60Z" fill={B} />
          <path d="M60 150 L140 80 L140 230 H60Z" fill={P} />
          <rect x="118" y="175" width="44" height="55" fill={V} />
          <rect x="172" y="160" width="28" height="26" fill={R} />
          <path d="M40 156 L140 68 L240 156" stroke={R} strokeWidth="10" fill="none" />
        </>
      );
    case "heart":
      return (
        <>
          <path d="M140 220 C60 165 50 110 85 88 C112 72 132 88 140 104 C148 88 168 72 195 88 C230 110 220 165 140 220Z" fill={B} />
          <path d="M140 220 C60 165 50 110 85 88 C112 72 132 88 140 104Z" fill={P} />
          <circle cx="205" cy="70" r="7" fill={R} />
          <circle cx="70" cy="60" r="4" fill={R} />
        </>
      );
    case "body":
      return (
        <>
          <circle cx="140" cy="125" r="62" fill={R} />
          <path d="M140 63 A62 62 0 0 0 140 187Z" fill={P} />
          <path d="M30 232 C90 190 190 190 250 232Z" fill={B} />
          <path d="M90 232 C110 206 170 206 190 232Z" fill={P} />
        </>
      );
    case "style":
      return (
        <>
          <path d="M70 200 C90 200 110 150 150 120 L200 95 C215 90 225 100 218 112 L180 175 L180 225 H170 L168 180 C140 205 110 215 70 215Z" fill={B} />
          <path d="M70 200 C90 200 110 150 150 120 L160 140 C130 165 105 200 70 215Z" fill={P} />
          <rect x="204" y="140" width="20" height="70" fill={R} />
          <path d="M204 140 L214 108 L224 140Z" fill={V} />
        </>
      );
    case "career":
      return (
        <>
          <rect x="62" y="100" width="156" height="100" fill={B} />
          <rect x="74" y="112" width="132" height="76" fill={V} />
          <path d="M90 170 L120 145 L145 160 L185 125" stroke={R} strokeWidth="7" fill="none" strokeLinejoin="round" />
          <rect x="40" y="200" width="200" height="10" fill={P} />
        </>
      );
    case "car":
      return (
        <>
          <path d="M50 185 C55 160 75 150 95 148 L120 120 C128 112 138 110 150 110 H185 C200 110 210 118 218 130 L232 150 C245 154 250 165 250 185Z" fill={B} />
          <path d="M128 125 H180 L195 148 H110Z" fill={V} />
          <circle cx="95" cy="190" r="20" fill={V} />
          <circle cx="205" cy="190" r="20" fill={V} />
          <circle cx="95" cy="190" r="8" fill={R} />
          <circle cx="205" cy="190" r="8" fill={R} />
          <rect x="30" y="215" width="220" height="5" fill={P} />
        </>
      );
    case "grow":
      return (
        <>
          <path d="M140 232 V120" stroke={B} strokeWidth="8" />
          <path d="M140 160 C100 160 80 130 85 100 C115 100 140 120 140 160Z" fill={P} />
          <path d="M140 135 C180 135 200 105 195 75 C165 75 140 95 140 135Z" fill={B} />
          <circle cx="205" cy="60" r="6" fill={R} />
          <circle cx="78" cy="70" r="4" fill={R} />
        </>
      );
    case "money":
      return (
        <>
          <ellipse cx="140" cy="200" rx="70" ry="16" fill={P} />
          <rect x="70" y="160" width="140" height="40" fill={R} />
          <ellipse cx="140" cy="160" rx="70" ry="16" fill={P} />
          <rect x="95" y="120" width="90" height="40" fill={R} />
          <ellipse cx="140" cy="120" rx="45" ry="11" fill={B} />
          <path d="M215 70 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill={B} />
        </>
      );
  }
}

export default function TileArt({ k }: { k: TileKind }) {
  const id = useId();
  const tone = PALETTE[TONE[k] ?? "deep"];
  const [a, b, c] = tone.bg;
  return (
    <svg viewBox="0 0 280 260" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.55" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.82" cy="0.12" r="0.6">
          <stop offset="0" stopColor={tone.glow} stopOpacity="0.45" />
          <stop offset="1" stopColor={tone.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="280" height="260" fill={`url(#${id}-bg)`} />
      <rect width="280" height="260" fill={`url(#${id}-glow)`} />
      {/* Drawn on a 280×260 board, scaled into the top of the tile so the title never covers it. */}
      <g transform="translate(42 -26) scale(0.7)">
        <Shapes k={k} />
      </g>
    </svg>
  );
}
