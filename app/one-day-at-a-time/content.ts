// ─────────────────────────────────────────────────────────────────────────────
// One Day at a Time, for couples: the words on the page, kept apart from the
// layout so the book's chapters, the app's check-ins and the offers can be
// edited in one place.
// ─────────────────────────────────────────────────────────────────────────────

import { CONTACT } from "@/app/lib/config";

export const TITLE = "One Day at a Time";
export const SUBTITLE = "A love and health book for couples, and the app you share.";

/** The book is laid out as one day together: each chapter is an hour you share. */
export const CHAPTERS: { time: string; title: string; text: string; practice: string }[] = [
  { time: "6:10 AM", title: "Wake Up on the Same Side", text: "Before the phones, before the news, one minute that belongs to the two of you.", practice: "Before either of you reaches for a phone, say good morning and one thing you're looking forward to." },
  { time: "6:45 AM", title: "Make Two Cups", text: "Love is mostly small, repeated and noticed. Start with the coffee.", practice: "Make the other person's drink exactly how they like it, without being asked." },
  { time: "7:30 AM", title: "The Goodbye Kiss Counts", text: "Six seconds, not a peck. Leave the house like it matters, because it does.", practice: "Count to six, out loud if you have to. Laugh about it. Do it anyway." },
  { time: "10:00 AM", title: "The Midday Text", text: "Not logistics. One line that says: I'm thinking about you, not the grocery list.", practice: "Send one line that has nothing to do with logistics." },
  { time: "12:30 PM", title: "Feed Each Other Well", text: "Health is easier when it's shared. Eat like you want the other one around for a long time.", practice: "Plan tonight's dinner together, with one vegetable you both like." },
  { time: "3:00 PM", title: "Your Moods Are Not a Verdict", text: "A bad afternoon is information, not proof the relationship is failing.", practice: "Tell them your mood like weather: \"I'm cloudy, it's not about you.\"" },
  { time: "5:45 PM", title: "The Reunion", text: "The first ten minutes home set the whole night. Arrive on purpose.", practice: "First ten minutes home: no chores, no news. Just ask how they really are." },
  { time: "6:30 PM", title: "Move Together", text: "A walk around the block is a workout, a date and a check-in at once.", practice: "Walk around the block. Hold hands for at least one corner." },
  { time: "8:00 PM", title: "Fight Fair, or Don't Fight Tonight", text: "Say the hard thing kindly, or agree to say it tomorrow. Both are love.", practice: "If it's heated, say \"Can we pick this up tomorrow at 10?\" and keep the date." },
  { time: "9:30 PM", title: "Love That Doesn't Cost Either of You Yourself", text: "Two whole people, not two halves. Keep your own light on.", practice: "Tell them one thing you're doing just for you this week, and cheer theirs." },
  { time: "10:45 PM", title: "Phones Down, Faces Up", text: "Rest is a shared practice. Protect the last hour like a promise.", practice: "Phones go to another room for the last thirty minutes." },
  { time: "11:59 PM", title: "Tomorrow Can Wait", text: "You loved each other today. That was the whole assignment.", practice: "Say one thing that went right today. Then sleep." },
];

/** How each of you is today, said like weather so it isn't a verdict. */
export const MOODS: { id: string; label: string; glyph: string; line: string }[] = [
  { id: "sunny", label: "Sunny", glyph: "☀", line: "Good day. Lean on me." },
  { id: "cloudy", label: "Cloudy", glyph: "☁", line: "A little low. Not about you." },
  { id: "stormy", label: "Stormy", glyph: "⚡", line: "Rough one. Be gentle with me." },
  { id: "tender", label: "Tender", glyph: "♡", line: "Soft today. I could use a hug." },
];

/** One question a day for the two of you. Answers stay hidden until you've both answered. */
export const QUESTIONS: string[] = [
  "What's one small thing I did recently that made you feel loved?",
  "When do you feel most like yourself around me?",
  "What's a memory of us you replay when you need a smile?",
  "What's one thing you'd like more of from me this week?",
  "What was the moment you knew this was real?",
  "What's something you're proud of that I might not know about?",
  "Where would you go with me tomorrow if money and time didn't matter?",
  "What does a perfect lazy Sunday look like for you?",
  "What's one habit of mine you secretly love?",
  "What helps you most when you've had a hard day?",
  "What's a dream you haven't said out loud yet?",
  "What's one way we've grown together this year?",
  "What song makes you think of us?",
  "What's something we used to do that you miss?",
  "How do you like to be comforted when you're upset?",
  "What's one thing about our home that feels like us?",
  "What's a fear you'd like me to understand better?",
  "What's one thing you'd thank your younger self for?",
  "What should we try for the first time together?",
  "What makes you feel most respected by me?",
  "What's your favourite way I say I love you, without saying it?",
  "What does taking care of our health together look like to you?",
  "What would you like us to stop worrying about?",
  "What do you want our ordinary Tuesday to feel like a year from now?",
];

/** The four kindnesses, practiced as a pair. */
export const PILLARS: { word: string; line: string; text: string }[] = [
  { word: "Body", line: "Healthy, together.", text: "Water, real food and movement are easier to keep when someone you love is keeping them too." },
  { word: "Mind", line: "Assume the best.", text: "Catch the story that says they don't care, and ask the question instead of writing the ending." },
  { word: "Heart", line: "Love that stays.", text: "Small, daily attention beats the grand gesture. Notice each other on purpose, every single day." },
  { word: "Rest", line: "Soft landings.", text: "Sleep, stillness and a home that feels like relief, for both of you." },
];

/** The daily check-in in the app. Each partner checks their own. */
export const CHECKS: { id: string; label: string; hint: string }[] = [
  { id: "water", label: "Drink water", hint: "Remind each other." },
  { id: "meal", label: "Share one real meal", hint: "Phones away for this one." },
  { id: "move", label: "Move for ten minutes", hint: "Together counts double." },
  { id: "kiss", label: "A six-second kiss", hint: "Not a peck. Count it." },
  { id: "thanks", label: "Say one thing you appreciate", hint: "Out loud, specific." },
];

/** One line for each day; the app picks today's from the date. */
export const DAILY_LINES: string[] = [
  "You don't have to fix the whole relationship today. Just love each other in this hour.",
  "Ask a real question tonight, then actually listen to the answer.",
  "Two whole people make a better love than two halves.",
  "Say thank you for something small. Small is where love lives.",
  "You can start over at 3 p.m. So can they.",
  "Be the soft place you both keep looking for.",
  "A walk together is a date, a workout and a conversation.",
  "Assume the best about them today. Ask before you decide.",
  "Protect the last hour of the night. It belongs to you two.",
  "Love is a habit before it's a feeling.",
  "Notice them like you did at the beginning.",
  "Nobody gets it right every day. Just come back to each other.",
  "Fight the problem, not the person.",
  "Tomorrow can wait. Tonight, rest together.",
];

/** MK's own lines from her published books, quoted word for word. */
export const QUOTES: { line: string; from: string }[] = [
  { line: "i know which loves are load-bearing and which are only decorative.", from: "Make My Own Light" },
  { line: "i will never dim another soul to make my own look brighter.", from: "Make My Own Light" },
  { line: "i would rather see and ache than be comfortable and asleep.", from: "Make My Own Light" },
  { line: "you are not late. you are simply not on a schedule that was ever yours.", from: "The Meantime" },
  { line: "to be continued is just a longer way of saying i survived.", from: "Make My Own Light" },
];

export const APP_FEATURES: { title: string; text: string }[] = [
  { title: "One check-in, two of you", text: "Five small kindnesses each. You see their day, they see yours, and nobody keeps score." },
  { title: "Today's line", text: "The same sentence from the book on both phones each morning, so you start the day on the same page." },
  { title: "Days together, not streaks", text: "The app counts the days you showed up for each other. Miss one and nothing resets." },
  { title: "Private by design", text: "Your check-ins stay between the two of you. No feed, no followers, no audience." },
];

function mailto(subject: string, lines: string[]) {
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

/** Offers. Until checkout links exist, each button opens a pre-written email to MK. */
export const OFFERS: {
  id: string;
  name: string;
  price: string;
  note: string;
  points: string[];
  cta: string;
  href: string;
  featured?: boolean;
}[] = [
  {
    id: "ebook",
    name: "The Ebook",
    price: "$29",
    note: "One copy, read together",
    points: ["All twelve hours", "Read it on any device", "Questions for two after each chapter"],
    cta: "Reserve the ebook",
    href: mailto("Reserve: One Day at a Time for couples (ebook)", ["Hi MK,", "", "Please save us a copy of the One Day at a Time ebook.", ""]),
  },
  {
    id: "couples-set",
    name: "The Couples Set",
    price: "$64",
    note: "Two paperbacks, one shared app",
    points: ["Two paperbacks, shipped", "The app, for both of you", "The ebook, free"],
    cta: "Reserve the set",
    href: mailto("Reserve: One Day at a Time Couples Set", ["Hi MK,", "", "Please save us the One Day at a Time Couples Set (two paperbacks and the app).", ""]),
    featured: true,
  },
  {
    id: "app",
    name: "The App for Two",
    price: "Early list",
    note: "Be the first couple in",
    points: ["The shared daily check-in", "Today's line, on both phones", "Your days together, kept private"],
    cta: "Join the early list",
    href: mailto("Early list: One Day at a Time app for couples", ["Hi MK,", "", "Please add us to the early list for the One Day at a Time couples app.", ""]),
  },
];
