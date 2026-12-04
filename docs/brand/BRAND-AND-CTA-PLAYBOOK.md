# MK Parrish · Marketer, Writer, Founder: brand and CTA playbook

The site's copy lives in `app/lib/brand.ts`. Change a line there and the homepage, hero, work-with-me form and promotions all update together.

## The name and the line

- **Name:** MK Parrish
- **Descriptor:** Marketer · Writer · Founder
- **The Four C's:** Content. Creative. Code. Commerce. Always in that order, always with periods.
- **Promise:** Marketing that sounds like you, words people keep, and the build that sells it.
- **Short form:** Four C's. One founder.

**Why these four:** each C is one of the roles. Content is the marketer, Creative is the writer, Code is the builder, and Commerce is the founder who sells her own books and products. The order runs from the most-hired work (content) to the proof behind it (commerce: "I run what I recommend").

**What changed (December 2026):** the brand used to be "Luxury Concierge · Cars. Code. Content. Creative." The car lane, the test-drive page, the sales desk and the LIBI builder pass are retired. Their old URLs redirect to the homepage (`next.config.ts`).

## The four lanes

| C | Tagline | What it covers | CTA | Goes to |
|---|---|---|---|---|
| Content | Marketing that gets finished. | Social, short-form video, outbound and full-funnel growth | Grow your audience | `/growth` |
| Creative | Brand, voice and words people remember. | Positioning, messaging, copy, the audit, books and poems | Sharpen your brand | `/brand` |
| Code | Websites engineered to convert. | Custom sites, redesigns, hosting and upkeep | Start your build | `/studio` |
| Commerce | Books, products and the business behind them. | MK's own books, journals, playbooks and downloads | Visit the shop | `/shop` |

## The CTA library

Use these exact words, so every page asks the same way.

| Use | CTA |
|---|---|
| Main ask, anywhere | **Book a call with MK** |
| Commerce | **Visit the shop** |
| Code | **Start your build** |
| Creative entry offer | **Get the $97 audit** |
| Phone | **Call or text MK** |
| Lead magnet | **Get the free checklist** |
| Social | **Follow the feed** |

Rules:
- Start with a verb, keep it to five words or fewer, and say what happens next.
- Use one main CTA per section, plus at most one quieter secondary.
- Make the phone number tappable everywhere, as `tel:` and `sms:` links.

## Promotions (rotating rail on the homepage)

| Lane | Promotion | Button |
|---|---|---|
| Code | Founding Redesign: a few full site rebuilds this quarter, discounted. | Claim a spot |
| Creative | The 48-Hour Positioning Audit: $97, no call required. | Get the audit |
| Content | Free: the 12-point Positioning Checklist I run before client work. | Get it free |
| Commerce | Books, journals and playbooks by MK, on the shelf now. | Browse |

## Ready-to-use lines

**Bios**
- Instagram / TikTok: `MK Parrish · Marketer · Writer · Founder 🖤 Content. Creative. Code. Commerce. Books + playbooks ↓`
- LinkedIn headline: `Marketer, writer and founder | Brand voice, content and websites that convert | Author`
- YouTube (@mk.parrish): `Marketing, writing and building in public. Four C's, one founder.`

**Email signature:** `MK Parrish · Marketer · Writer · Founder · mkparrish.com`

**Post sign-offs:** `Four C's. One founder.` / `Write yourself into the room.`

**Hooks**
- "Four C's. One founder. Zero handoffs."
- "The content, the creative, the code and the commerce, from one desk."
- "Not an agency. A founder."

**"Blondepreneur":** use it as a playful series name or hashtag on social (#blondepreneur, "Blondepreneur Notes"), never as the title on the site, a résumé or LinkedIn. It is a wink that works in a feed and undersells you in a hiring manager's inbox.

## Visual motifs

Thin white crosses, neon pink hearts and thin anchors (`app/components/home/Motifs.tsx`) appear as floating accents, the cross · heart · anchor divider between sections, and the frame of the neon quote sign. Keep them sparse: two to four per section at most, and never over body text.

## Quotes

The neon sign rotates MK's own lines, word for word from her books and poems (`NEON_LINES` in `app/lib/brand.ts`). Add new lines there, with the book or poem they come from.
