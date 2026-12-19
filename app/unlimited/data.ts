// Content for /unlimited, the private "Me, Unlimited" life app.
//
// This repo is public, so everything here is deliberately general. Anything
// personal (names, places, what someone is letting go of) is typed in by the
// person using the app and lives only in their browser's localStorage.

export type TileKind = "home" | "heart" | "body" | "style" | "career" | "car" | "grow" | "money";

export type Tile = { id: string; k: TileKind; title: string; why: string; step: string; pct: number; img?: string };
export type PlanStep = { id: string; q: number; t: string; d: boolean };
export type ReleaseItem = { id: string; t: string; x: boolean };
export type Day = { mood: string; int: string[]; id: boolean[]; h: number[] };
export type JournalEntry = { id: string; at: number; p: string; t: string; g: string };

export type AppState = {
  word: string;
  iam: string;
  tiles: Tile[];
  plan: PlanStep[];
  rel: ReleaseItem[];
  keeps: string[];
  letters: number;
  days: Record<string, Day>;
  journal: JournalEntry[];
  dates: { fav: number[]; done: number[] };
  learn: number[];
};

// Same key and shape as the standalone artifact version, so a backup copied
// from one restores into the other.
export const STORAGE_KEY = "meUnlimited.v1";

export const TILE_KINDS: TileKind[] = ["home", "heart", "body", "style", "career", "grow", "car", "money"];

export function seedState(): AppState {
  return {
    word: "Abundance",
    iam: "A woman who is calm, loved, healthy, stylish, well paid and free.",
    tiles: [
      { id: "t1", k: "home", title: "Home with my love", why: "A soft place to land. Peace, laughter and a home that feels like us.", step: "Pick a move-in date and make a packing plan", pct: 20 },
      { id: "t2", k: "heart", title: "Heal and let go", why: "I honor the past and stop carrying it.", step: "Write my letter in the Let go section", pct: 10 },
      { id: "t3", k: "body", title: "Strong, healthy, glowing", why: "Energy for the life I want, and to feel sexy in my skin.", step: "Book a check-up and walk 30 minutes, 4 days a week", pct: 10 },
      { id: "t4", k: "style", title: "My signature style", why: "Dressing like the woman I am becoming.", step: "Clear out what doesn't fit me or my life", pct: 15 },
      { id: "t5", k: "career", title: "A better-paying job", why: "Work that values me and pays what I'm worth.", step: "Update my resume with AI and apply to 3 roles a week", pct: 5 },
      { id: "t6", k: "grow", title: "Grow where I work", why: "Bring new ideas and AI tools that make me stand out.", step: "Pitch one AI-powered idea at work", pct: 10 },
      { id: "t7", k: "car", title: "My own car", why: "Freedom to go anywhere, anytime.", step: "Check my credit and set a monthly budget", pct: 5 },
      { id: "t8", k: "money", title: "Unlimited abundance", why: "Savings, peace of mind and money to enjoy life.", step: "Open a savings account and auto-save every payday", pct: 5 },
    ],
    plan: [
      { id: "p1", q: 0, t: "Choose a move-in date", d: false },
      { id: "p2", q: 0, t: "Declutter and pack one room a week", d: false },
      { id: "p3", q: 0, t: "Set up a shared budget", d: false },
      { id: "p4", q: 0, t: "Write and release my letter", d: false },
      { id: "p5", q: 1, t: "Book a full check-up and set a fitness routine", d: false },
      { id: "p6", q: 1, t: "Check my credit score and fix any errors", d: false },
      { id: "p7", q: 1, t: "Start the 12-week AI path", d: false },
      { id: "p8", q: 1, t: "Save for a car down payment every payday", d: false },
      { id: "p9", q: 2, t: "Get pre-approved for a car loan and buy my car", d: false },
      { id: "p10", q: 2, t: "Rewrite my resume and LinkedIn with AI help", d: false },
      { id: "p11", q: 2, t: "Apply to 3 better-paying roles a week", d: false },
      { id: "p12", q: 2, t: "Show my team one AI workflow I built", d: false },
      { id: "p13", q: 3, t: "Negotiate my new offer or a raise", d: false },
      { id: "p14", q: 3, t: "Refresh my wardrobe around my signature style", d: false },
      { id: "p15", q: 3, t: "Plan a getaway for two", d: false },
      { id: "p16", q: 4, t: "Celebrate everything I did this year", d: false },
      { id: "p17", q: 4, t: "Make my 2028 vision board", d: false },
    ],
    rel: [
      { id: "r1", t: "Believing I have to settle", x: false },
      { id: "r2", t: "Shrinking myself to keep the peace", x: false },
    ],
    keeps: [
      "The love. It was real, and it shaped me.",
      "Every tear taught me what I deserve.",
      "I survived all of it, and I'm still soft.",
    ],
    letters: 0,
    days: {},
    journal: [],
    dates: { fav: [], done: [] },
    learn: [],
  };
}

export const TABS = [
  ["me", "Me"],
  ["vision", "Vision board"],
  ["plan", "Plan"],
  ["release", "Let go"],
  ["glow", "Glow-up"],
  ["dates", "Date nights"],
  ["learn", "Learn AI"],
  ["apps", "Apps"],
  ["journal", "Journal"],
] as const;
export type TabKey = (typeof TABS)[number][0];

export const AFFIRMATIONS = [
  "I am allowed to want more, and I am allowed to have it.",
  "Abundance flows to me because I make room for it.",
  "I choose peace over proving.",
  "My past made me wise. It does not make my choices.",
  "I am loved, I am safe, I am home.",
  "I deserve a life that feels good on the inside.",
  "Every day I become more of who I really am.",
  "Money, love and joy are easy for me to receive.",
  "I trust myself with my own life.",
  "I am the woman my younger self prayed for.",
  "My body is strong and my heart is open.",
  "Good things are not too good for me.",
];

export const MOODS = ["Glowing", "Calm", "Okay", "Tender", "Heavy"];

export const HABITS = [
  "8 glasses of water",
  "30 minutes of movement",
  "7+ hours of sleep",
  "Skincare, morning and night",
  "No phone in bed",
  "Something just for me",
];

export const DEFAULT_INTENTIONS = ["Drink water before coffee", "Move my body for 30 minutes", "Text someone I love"];

export const SEASONS = [
  "Now to January: new chapter",
  "Winter: foundations",
  "Spring: momentum",
  "Summer: rise",
  "Fall: celebrate",
];

// ── Glow-up ──────────────────────────────────────────────────────────────────
export type Shop = "nordstrom" | "sephora" | "amazon";
export const shopUrl = (s: Shop, q: string) => {
  const k = encodeURIComponent(q);
  if (s === "nordstrom") return `https://www.nordstrom.com/sr?keyword=${k}`;
  if (s === "sephora") return `https://www.sephora.com/search?keyword=${k}`;
  return `https://www.amazon.com/s?k=${k}`;
};
export const SHOP_NAME: Record<Shop, string> = { nordstrom: "Nordstrom", sephora: "Sephora", amazon: "Amazon" };

export const LOOKS: { title: string; note: string; items: [string, Shop][] }[] = [
  {
    title: "Date night siren",
    note: "For dinner out and making him forget his own name.",
    items: [
      ["Black satin slip midi dress", "nordstrom"],
      ["Strappy stiletto sandals", "nordstrom"],
      ["Gold drop earrings", "amazon"],
      ["Mini chain shoulder bag", "nordstrom"],
      ["MAC Ruby Woo lipstick", "sephora"],
      ["Charlotte Tilbury Pillow Talk lip liner", "sephora"],
    ],
  },
  {
    title: "Effortless chic",
    note: "Errands, brunch and looking expensive without trying.",
    items: [
      ["High-waisted wide-leg trousers", "nordstrom"],
      ["Square-neck bodysuit", "nordstrom"],
      ["Pointed-toe mules", "nordstrom"],
      ["Chunky gold hoops", "amazon"],
      ["Rare Beauty Soft Pinch liquid blush", "sephora"],
      ["Fenty Beauty Gloss Bomb", "sephora"],
    ],
  },
  {
    title: "Boss energy",
    note: "Interviews and the job that pays what you are worth.",
    items: [
      ["Tailored oversized blazer", "nordstrom"],
      ["Silk button-up blouse", "nordstrom"],
      ["Block-heel pointed pumps", "nordstrom"],
      ["Structured leather tote", "nordstrom"],
      ["NARS Radiant Creamy Concealer", "sephora"],
      ["Maybelline Sky High mascara", "amazon"],
    ],
  },
  {
    title: "Soft weekend glow",
    note: "Home together, coffee, sunshine.",
    items: [
      ["Linen two-piece set", "nordstrom"],
      ["Slide sandals", "nordstrom"],
      ["Satin pajama set", "nordstrom"],
      ["Silk scrunchies", "amazon"],
      ["Tinted moisturizer with SPF", "sephora"],
      ["Laneige Lip Sleeping Mask", "sephora"],
    ],
  },
];

export type LinkRow = [name: string, url: string, note: string];

export const STORES: [string, LinkRow[]][] = [
  ["Makeup and skin", [
    ["Sephora", "https://www.sephora.com", "Prestige makeup, rewards"],
    ["Ulta Beauty", "https://www.ulta.com", "High-end and drugstore"],
    ["Fenty Beauty", "https://fentybeauty.com", "Shades for everyone"],
    ["Charlotte Tilbury", "https://www.charlottetilbury.com", "Glam classics"],
    ["e.l.f. Cosmetics", "https://www.elfcosmetics.com", "Great looks on a budget"],
  ]],
  ["Clothes", [
    ["Nordstrom", "https://www.nordstrom.com", "Everything, free returns"],
    ["Revolve", "https://www.revolve.com", "Date-night dresses"],
    ["Reformation", "https://www.thereformation.com", "Feminine, flattering"],
    ["Skims", "https://skims.com", "Shapewear and loungewear"],
    ["Quince", "https://www.quince.com", "Luxury basics, lower prices"],
  ]],
  ["Shoes", [
    ["Steve Madden", "https://www.stevemadden.com", "Trendy heels and boots"],
    ["Sam Edelman", "https://www.samedelman.com", "Classic and comfortable"],
    ["DSW", "https://www.dsw.com", "Big selection, good deals"],
    ["Schutz", "https://www.schutz-shoes.com", "Statement heels"],
  ]],
  ["Smart money style", [
    ["Rent the Runway", "https://www.renttherunway.com", "Rent designer for events"],
    ["Poshmark", "https://poshmark.com", "Pre-loved designer"],
    ["ThredUp", "https://www.thredup.com", "Secondhand for less"],
    ["Pinterest", "https://www.pinterest.com", "Build style boards"],
  ]],
];

// ── Date nights ──────────────────────────────────────────────────────────────
export const DATES: { t: string; d: string; where: "Home" | "Out" | "Away"; cost: string }[] = [
  { t: "Candlelit dinner we cook together", d: "Pick a recipe neither of you has made, pour wine, slow dance while it simmers.", where: "Home", cost: "$" },
  { t: "Dress-up date at home", d: "Both get fully dressed up like it's a fancy restaurant. Cocktails, music, eye contact.", where: "Home", cost: "$" },
  { t: "Spa night for two", d: "Robes, massage oil, face masks, a warm bath and a slow playlist.", where: "Home", cost: "$" },
  { t: "Blanket fort movie marathon", d: "Fairy lights, his favorite snacks, your favorite movie, no phones.", where: "Home", cost: "$" },
  { t: "Tasting night", d: "Chocolate, cheese and three wines. Rate everything, feed each other the winners.", where: "Home", cost: "$$" },
  { t: "Breakfast in bed date", d: "Pancakes, coffee and staying in bed until noon.", where: "Home", cost: "$" },
  { t: "Recreate our first date", d: "Same place or same vibe. Tell each other what you thought that night.", where: "Out", cost: "$$" },
  { t: "Jazz bar and a little black dress", d: "Low lights, live music, a drink and a reason to wear the dress.", where: "Out", cost: "$$" },
  { t: "Salsa or bachata class", d: "Learn to move together. It's flirty, funny and a little hot.", where: "Out", cost: "$$" },
  { t: "Hotel staycation", d: "One night in a nice hotel in your own city. Room service, robes, no chores.", where: "Out", cost: "$$$" },
  { t: "Speakeasy cocktail crawl", d: "Find two hidden bars, order something you've never tried.", where: "Out", cost: "$$" },
  { t: "Sunset drive in my new car", d: "Windows down, my playlist, ending somewhere with a view.", where: "Out", cost: "$" },
  { t: "Picnic and stargazing", d: "Blanket, charcuterie, a warm hoodie and a sky map app.", where: "Out", cost: "$" },
  { t: "Couples cooking class", d: "Learn a new cuisine and take the recipe home.", where: "Out", cost: "$$$" },
  { t: "Comedy club night", d: "Laughing together is its own kind of intimacy.", where: "Out", cost: "$$" },
  { t: "Weekend getaway", d: "A cabin, a beach or a small town two hours away. Just us.", where: "Away", cost: "$$$" },
];

// ── Learn AI ─────────────────────────────────────────────────────────────────
export const WEEKS: { t: string; d: string; links: [string, string][] }[] = [
  { t: "Meet your AI assistant", d: "Use Claude every day this week: plan meals, draft texts, think through decisions. Notice what it's great at.", links: [["Anthropic Academy", "https://www.anthropic.com/learn"]] },
  { t: "Learn to ask well", d: "Practice giving context, examples and a clear goal. Save your best prompts in a note.", links: [["Prompting guide", "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview"]] },
  { t: "Google AI Essentials", d: "A beginner course on using AI at work, with a certificate for your resume.", links: [["Google AI Essentials", "https://grow.google/ai-essentials/"]] },
  { t: "AI for Everyone", d: "Understand what AI can and can't do, and how companies use it.", links: [["Coursera course", "https://www.coursera.org/learn/ai-for-everyone"]] },
  { t: "AI at work", d: "Build a client intake questionnaire, a step-by-step plan template and a follow-up email, all with AI.", links: [["Claude", "https://claude.ai"]] },
  { t: "Design with AI", d: "Make social posts, flyers and before-and-after graphics with AI design tools.", links: [["Canva", "https://www.canva.com"]] },
  { t: "Build your second brain", d: "Set up one place for notes, goals and client info.", links: [["Notion", "https://www.notion.com"]] },
  { t: "Automate the boring stuff", d: "Connect apps so reminders, forms and emails run themselves.", links: [["Zapier", "https://zapier.com"]] },
  { t: "Python basics", d: "The friendliest first coding language, and the language of AI.", links: [["freeCodeCamp", "https://www.freecodecamp.org"], ["Python tutorial", "https://docs.python.org/3/tutorial/"]] },
  { t: "Java and JavaScript basics", d: "Java runs Android apps and many company systems; JavaScript runs every website, including this one.", links: [["Learn Java", "https://dev.java/learn/"], ["Learn JavaScript", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting"]] },
  { t: "Build something small", d: "Make a tiny app or tool with AI's help, like a packing checklist for a move. Save it on GitHub.", links: [["GitHub", "https://github.com"]] },
  { t: "Show the world", d: "Add your new skills and certificates to your resume and LinkedIn. Start applying with confidence.", links: [["LinkedIn", "https://www.linkedin.com"]] },
];

export const TRENDS: [string, string][] = [
  ["AI agents", "Assistants that don't just answer, they do the task: book, fill forms, follow up. Learn to give them clear jobs."],
  ["Talking to computers", "Voice is becoming a normal way to work. Practice explaining what you want out loud."],
  ["AI for small businesses", "Service businesses use AI for scheduling, quotes, plans and marketing. That's your edge."],
  ["Build without coding", "Tools now turn plain English into apps and websites. Knowing a little code makes you even better at it."],
  ["Photos to plans", "AI can look at a photo of a messy room and suggest a plan of attack."],
  ["Trust and privacy", "People who know how to use AI safely, protecting client info, are in demand."],
];

// ── Apps ─────────────────────────────────────────────────────────────────────
export const APPS: [string, LinkRow[]][] = [
  ["Mind and healing", [
    ["Calm", "https://www.calm.com", "Sleep and meditation"],
    ["Finch", "https://finchcare.com", "Self-care pet, gentle habits"],
    ["Day One", "https://dayoneapp.com", "Private journaling"],
    ["BetterHelp", "https://www.betterhelp.com", "Online therapy"],
  ]],
  ["Body and health", [
    ["Nike Training Club", "https://www.nike.com/ntc-app", "Free workouts"],
    ["MyFitnessPal", "https://www.myfitnesspal.com", "Food and nutrition"],
    ["Flo", "https://flo.health", "Cycle and health"],
    ["WaterMinder", "https://waterminder.com", "Water reminders"],
  ]],
  ["Money and abundance", [
    ["YNAB", "https://www.ynab.com", "Budget every dollar"],
    ["Rocket Money", "https://www.rocketmoney.com", "Cancel unused subscriptions"],
    ["Credit Karma", "https://www.creditkarma.com", "Free credit score"],
    ["Honeydue", "https://www.honeydue.com", "Money as a couple"],
  ]],
  ["Career", [
    ["LinkedIn", "https://www.linkedin.com", "Network and job alerts"],
    ["Indeed", "https://www.indeed.com", "Job search"],
    ["Glassdoor", "https://www.glassdoor.com", "Salaries and reviews"],
    ["Coursera", "https://www.coursera.org", "Courses and certificates"],
  ]],
  ["AI and creativity", [
    ["Claude", "https://claude.ai", "Thinking partner, writing, plans"],
    ["Canva", "https://www.canva.com", "Design anything"],
    ["Notion", "https://www.notion.com", "Notes and planning"],
    ["Perplexity", "https://www.perplexity.ai", "Research with sources"],
  ]],
  ["Home and the move", [
    ["Sortly", "https://www.sortly.com", "Label and track boxes"],
    ["Tody", "https://todyapp.com", "Cleaning routines"],
    ["Paprika", "https://www.paprikaapp.com", "Recipes and meal plans"],
    ["Splitwise", "https://www.splitwise.com", "Split shared costs"],
  ]],
  ["Car", [
    ["CarGurus", "https://www.cargurus.com", "Fair price ratings"],
    ["Edmunds", "https://www.edmunds.com", "Reviews and true cost"],
    ["Kelley Blue Book", "https://www.kbb.com", "Car values"],
    ["Carvana", "https://www.carvana.com", "Buy online"],
  ]],
  ["Love and style", [
    ["Paired", "https://www.paired.com", "Couples questions and games"],
    ["Pinterest", "https://www.pinterest.com", "Style and home boards"],
    ["Whering", "https://whering.co.uk", "Digital closet, outfit ideas"],
    ["OpenTable", "https://www.opentable.com", "Book date nights"],
  ]],
];

export const PROMPTS = [
  "What did I do today that my future self will thank me for?",
  "What am I ready to stop carrying?",
  "Where did I feel most like myself this week?",
  "What does abundance look like on an ordinary Tuesday?",
  "What do I love about the life I'm building?",
  "What would I do if I knew I couldn't fail?",
  "What did the hard years teach me that I'm proud of?",
  "How do I want to feel when I wake up on January 1, 2028?",
  "What is one boundary that would protect my peace?",
  "What made me feel beautiful today?",
];
