/**
 * Organized Therapy growth strategy: every fact, number and plan item lives here.
 * The /organized-therapy page and the pitch deck
 * (`node scripts/build-organized-therapy-deck.mjs`) both read this file, so a
 * change here updates both. Plain data with erasable types only, so Node can
 * import it directly without a build step.
 *
 * Sources (checked December 2026): Google rating and count via NassauPros;
 * Angi and HomeAdvisor listings; Nextdoor business page; the Instagram profile;
 * organizedtherapy.com and organizedtherapy.jobbersites.com as indexed by search.
 * organizedtherapy.com could not be loaded from the build session, so BRAND
 * below is a calm sage-and-linen reading of the name, not sampled from the
 * site. Swap the hex values here once the real ones are confirmed.
 */

export const BRAND = {
  linen: "#F7F3EC",
  cream: "#EFE8DC",
  sand: "#D9CCB6",
  sage: "#8E9F86",
  sageDeep: "#5E7158",
  forest: "#2E392D",
  ink: "#232822",
  clay: "#B5866A",
  muted: "#6B7268",
  /** Google Fonts css2 families for the deck build (the page loads the same two through next/font). */
  fontsUrl:
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Jost:wght@300;400;500;600&display=swap",
};

export const COMPANY = {
  name: "Organized Therapy",
  founder: "Victoria",
  address: "189 Hempstead Avenue, Lynbrook, NY",
  since: "2021",
  area: "Long Island and the Greater NYC Metro",
  instagram: "@organizedtherapy_",
  services: ["Professional organizing", "Move management", "Closet systems", "Garage systems"],
  process: ["Consultation", "Assessment", "Design", "Schedule", "Implement"],
};

export const MK = {
  name: "Mary Kate Parrish",
  short: "MK Parrish",
  email: "mkp414@icloud.com",
  phone: "(347) 853-4238",
  tel: "+13478534238",
  linkedin: "linkedin.com/in/mkparrish",
  site: "mkparrish.com",
  pageUrl: "https://www.mkparrish.com/organized-therapy",
};

export const HERO = {
  eyebrow: "Growth strategy · Prepared for Victoria",
  title: "The most-loved organizer on Long Island should also be the most booked.",
  lede:
    "Organized Therapy has the reviews most home-service businesses spend years chasing. This is my plan to turn that reputation into a steady, year-round flow of the right jobs, and the marketing role I'd play in it.",
};

/** Public proof, as listed on each platform. */
export const PROOF = [
  { stat: "5.0★", label: "133 Google reviews", desc: "A perfect score at a volume most local competitors don't come close to." },
  { stat: "4.9★", label: "HomeAdvisor", desc: "29 reviews. Clients call out solutions that use what's already in the home, with no judgment." },
  { stat: "4.88★", label: "Angi", desc: "25 reviews, with free project estimates on every job." },
  { stat: "3×", label: "Neighborhood Favorite", desc: "Named a Nextdoor Neighborhood Favorite in Lynbrook in 2022, 2023 and 2024." },
];

export const PROOF_NOTE =
  "In business since 2021. About 3,700 Instagram followers. The reputation is already there. The marketing just hasn't caught up with it yet.";

export const MARKET = [
  { stat: "$12–15B", label: "Global market, 2026", desc: "Published estimates for professional organizing, with residential the largest share." },
  { stat: "8–14%", label: "Yearly growth", desc: "Projected annual growth through the early 2030s, depending on the report." },
  { stat: "$55–100", label: "Per hour on Long Island", desc: "HomeAdvisor's range for Nassau organizers. Project pricing is common for whole-room and multi-room work." },
];

export const MARKET_NOTE =
  "Most of the demand on Long Island comes at turning points: people buying, selling or downsizing a home, building new or remodeling, and families who've outgrown their space. Organized Therapy already serves all of them. The plan is to be the name that comes up at each of those moments.";

/** What public listings show. Each item is a fix in the first 90 days. */
export const LEAKS = [
  {
    title: "Two front doors",
    desc: "organizedtherapy.com and the Jobber site both rank and say different things (one lists New Jersey, one doesn't). Search engines split the credit between them, and visitors see two versions of the business.",
  },
  {
    title: "Listings that disagree",
    desc: "Public listings show more than one phone number. Google trusts a business more when its name, address and phone match everywhere, and every mismatch can cost a ranking and a call.",
  },
  {
    title: "Reviews that don't sell",
    desc: "133 five-star Google reviews is the strongest asset the business has, but they live on other sites. They should sit right next to every 'Book a free estimate' button.",
  },
  {
    title: "Work nobody sees",
    desc: "Every job is a before-and-after, but with about 3,700 Instagram followers and 133+ happy clients, most of that work never gets posted. The best marketing Organized Therapy has is already happening in clients' homes.",
  },
  {
    title: "Referrals left to chance",
    desc: "Moves, new builds and downsizing come through realtors, builders, movers and attorneys. Right now those referrals happen by luck. They should come through a program partners want to use.",
  },
];

export const POSITIONING = {
  line: "Therapy for your home.",
  support:
    "The name already makes the promise: calm, no judgment, and someone who listens first. Reviewers say it on their own: no judgment, solutions with what's already in the home, unpacked in record time. Every page, post and partner kit should say it the same way.",
  pillars: [
    { title: "Calm", desc: "The feeling clients describe first. Every visual, word and call to action should feel like a deep breath." },
    { title: "No judgment", desc: "Reviewers bring it up on their own. Say it out loud, because it's what stops people from calling." },
    { title: "Systems that stick", desc: "Not a one-day tidy. A plan, the right storage and a routine the family can keep." },
    { title: "Done for you", desc: "From the first consult to the last label, including the move, the install and the donation run." },
  ],
};

export type Phase = { phase: string; title: string; items: string[] };

export const SHORT_TERM: Phase[] = [
  {
    phase: "Days 1–30",
    title: "One front door",
    items: [
      "Make organizedtherapy.com the only website: move anything useful over from the Jobber site and redirect it, with Jobber's request form built into every page",
      "Match the name, address and phone on Google, Angi, HomeAdvisor, Nextdoor, Yelp, Facebook and Instagram",
      "Rebuild the Google Business Profile: each service listed, the towns served, fresh photos and a weekly post",
      "Turn on an automatic review request when each Jobber job closes, with a direct Google review link",
      "Answer every estimate request within 15 minutes during business hours, with a text-back template and a photo checklist",
    ],
  },
  {
    phase: "Days 31–60",
    title: "Show the work",
    items: [
      "Start the content engine: before-and-after Reels from every job (with client permission), three a week",
      "Publish service pages for the top 12 towns: move management in Rockville Centre, closet systems in Garden City and so on",
      "Launch a free guide, the Moving Day Playbook, that collects emails and leads to a free estimate",
      "Add reviews, starting prices and the five-step process to every service page",
      "Post the work on Nextdoor and in local Facebook groups, where Organized Therapy is already a three-time Neighborhood Favorite",
    ],
  },
  {
    phase: "Days 61–90",
    title: "Open the partner doors",
    items: [
      "Launch the Realtor Closing Gift: a certificate realtors give buyers for an unpacking and settling-in session",
      "Introduce closet and garage systems to Long Island builders and remodelers through the Long Island Builders Institute (LIBI)",
      "Test Google Local Services Ads, which charge per lead, in two towns. Grow the budget only if leads cost less than the target",
      "Build a one-page dashboard of leads by source, booking rate, average job value and review count, and review it every Monday",
    ],
  },
];

export const LONG_TERM = [
  {
    horizon: "Months 4–6",
    title: "Packages people can say yes to",
    desc: "Turn custom quotes into four named packages with starting prices: The Reset (one space), The Move (move-out, move-in or both), The System (closet and garage design and install) and The Tune-Up (seasonal upkeep). Clients get an easy first step, and every estimate starts higher.",
  },
  {
    horizon: "Months 6–9",
    title: "Recurring revenue",
    desc: "The Tune-Up becomes a membership: two or four visits a year to reset closets, pantries and garages as seasons and kids change. Revenue becomes steadier, slow months fill and the team stays booked between big jobs.",
  },
  {
    horizon: "Months 6–12",
    title: "A partner channel",
    desc: "Realtors, builders, movers, interior designers, elder-law attorneys and senior-living communities each get a co-branded kit, a referral link and a quarterly thank-you. The goal is for 30% of booked revenue to come through partners.",
  },
  {
    horizon: "Months 9–18",
    title: "Grow the team with demand",
    desc: "A recruiting page and 'meet the team' content that attract organizers, plus a training playbook so every session runs the Organized Therapy way. The team grows as fast as the bookings do.",
  },
  {
    horizon: "Months 12–24",
    title: "New towns, new revenue",
    desc: "Expand town by town, from Nassau to western Suffolk, Queens and Brooklyn, then New Jersey, each with its own page. Add revenue lines: a shop of favorite products with affiliate links, digital guides, library and corporate workshops, and office organizing.",
  },
];

export const ROADMAP = [
  { q: "Q1 2027", title: "Foundation", desc: "One site, matching listings, the review engine, a fast reply to every lead" },
  { q: "Q2 2027", title: "Engine", desc: "Content three times a week, town pages, the free guide and email" },
  { q: "Q3 2027", title: "Partners & paid", desc: "The Realtor Closing Gift, LIBI builders and Google Local Services Ads" },
  { q: "Q4 2027", title: "Packages", desc: "Named packages, starting prices and the Tune-Up membership" },
  { q: "2028", title: "Expand", desc: "New towns, new team members and new revenue lines" },
];

export const CONTENT = {
  intro:
    "I build social content with code: templates in your colors, captions in your voice, music timed to each cut, and a posting schedule set up in Metricool. It's the same system I use for Mercedes-Benz of Smithtown. The team films three short clips at each job. I turn them into posts that keep going out even on the busiest weeks.",
  steps: [
    { k: "Shoot", v: "Before, during and after clips at every job, from a 30-second checklist" },
    { k: "Build", v: "Reels, carousels and stories made from your brand templates" },
    { k: "Schedule", v: "Instagram, TikTok, Facebook, Google and Nextdoor, posted on a schedule" },
    { k: "Convert", v: "Every post ends with one ask: Book a free estimate" },
  ],
  pillars: [
    { title: "The Reveal", desc: "Before-and-after transformations. The post that gets shared and saved." },
    { title: "Session Notes", desc: "One tip for one space in 20 seconds. Useful enough to save, and it shows the expertise." },
    { title: "Moving Day", desc: "Move management from the client's side, from packing to the first night in the new house." },
    { title: "Built In", desc: "Closet and garage installs with design proposals, slat walls and epoxy floors. The bigger jobs, shown off." },
    { title: "Meet the Team", desc: "The people who come into clients' homes. It builds trust and helps with hiring." },
  ],
  cadence: [
    ["3", "Reels a week"],
    ["2", "Carousels a week"],
    ["1", "Google post a week"],
    ["1", "Nextdoor post a week"],
    ["1", "Email a month"],
  ] as [string, string][],
};

export const PARTNERS = {
  intro:
    "For LIBI's November dinner I built a QR Builder Pass. Guests scan it, fill in 30 seconds of info and reveal a personal pass with a perk. When they share it, both passes upgrade, so people recruit each other. The same system works for the partners who see Organized Therapy's clients first.",
  list: [
    {
      who: "Realtors",
      offer: "The Realtor Closing Gift",
      desc: "A co-branded certificate for an unpacking and settling-in session that the realtor gives at closing. The buyer scans it to book, and the realtor gets a Reel of the finished home to share.",
    },
    {
      who: "Builders & remodelers",
      offer: "Closets and garages, built in",
      desc: "Closet and garage systems offered as an upgrade on new builds and remodels, introduced through LIBI, where I already work with Long Island builders.",
    },
    {
      who: "Movers",
      offer: "A referral swap",
      desc: "Organized Therapy packs and unpacks, and the mover moves. Each refers the other, with one shared checklist for the client.",
    },
    {
      who: "Attorneys & senior living",
      offer: "Life transitions, handled gently",
      desc: "Downsizing, estates and life changes, handled with the same calm and no-judgment care clients already praise in reviews.",
    },
  ],
};

export const KPIS = [
  ["Google reviews", "133 → 250 by the end of 2027, from automatic requests after every job"],
  ["Estimate requests", "Measure where they start, then double them within six months"],
  ["Response time", "Under 15 minutes during business hours, measured in Jobber"],
  ["Partner revenue", "30% of booked revenue from partners by month 12"],
  ["Tune-Up members", "50 active memberships by month 12"],
  ["Instagram", "About 3,700 → 10,000 followers, with saves and shares tracked on every Reel"],
];

export const KPI_NOTE =
  "These are proposed targets. The first 30 days set the real starting numbers from Jobber, Google and Instagram, and every target is reset against them.";

export const ROLE = {
  title: "My role: marketing and growth, with my hands in the work",
  desc: "I'd run Organized Therapy's marketing from end to end. I'd also work sessions alongside the team, which is where the best content and the best client stories come from.",
  owns: [
    { k: "Code", title: "Website & booking", desc: "One fast website that I build and maintain: town pages, Jobber booking, reviews on every page, and tracking for where each lead comes from." },
    { k: "Content", title: "The content engine", desc: "Reels, carousels, Google and Nextdoor posts, all built from templates and scheduled weeks ahead." },
    { k: "Creative", title: "Brand & voice", desc: "Therapy for your home: the message, the copy, the free guide and the emails, all saying the same thing." },
    { k: "Community", title: "Partners", desc: "The Realtor Closing Gift, LIBI builders, movers and attorneys. I open the doors and keep the relationships going." },
  ],
  options: [
    { title: "Organizer + marketing", desc: "Part-time on the team in clients' homes, plus a set number of marketing hours each week. Content gets captured at every job." },
    { title: "Fractional marketing lead", desc: "10 to 15 hours a week running the full plan, with a Monday dashboard and a monthly review with you." },
    { title: "90-day sprint", desc: "A fixed project covering the first 90 days: one site, the review engine, the content engine and the realtor program. Then we decide what's next." },
  ],
};

/** Work from mkparrish.com and the career behind it. Every item matches a page or file in this repo. */
export const BUILT = [
  { from: "mkparrish.com", to: "I designed, wrote and coded my whole website myself, including a shop with Stripe checkout, booking pages and lead capture." },
  { from: "Mercedes-Benz of Smithtown social kit", to: "Seven volumes of Reels and posts built with code, each scored to music and scheduled in Metricool, all ending on a test-drive booking page I built." },
  { from: "LIBI Builder Pass", to: "A QR lead-capture page that reveals a personal pass, where sharing upgrades both passes. It's the model for the Realtor Closing Gift." },
  { from: "Follow-up pipeline", to: "A tool that tells me who to call each day, on a day 1, 2, 4, 7, 14, 21 and 30 schedule, so no lead goes quiet." },
];

export const CAREER = [
  { from: "Atlantic Ultraviolet · Hauppauge", to: "Ran marketing for a Long Island manufacturer: campaigns, calendars, budgets and dashboards." },
  { from: "Ericsson · Partner programs", to: "Scaled partner marketing to $200M+ in influenced revenue with kits partners could run on their own." },
  { from: "DEFY Media", to: "Grew a 150+ partner creator network to 80M+ monthly viewers, and kept 150+ client accounts on track." },
];

export const WEEK_ONE = [
  "Check every listing and fix the phone number and address everywhere",
  "Turn on review requests in Jobber and send them to the last 30 clients",
  "Film one job and post its first three Reels",
  "Draft the Realtor Closing Gift and show it to two realtors",
];

export const CLOSE = "Calm spaces, systems that stick, and a calendar that stays full.";
