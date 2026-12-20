// ─────────────────────────────────────────────────────────────────────────────
// One Day at a Time: the words on the page, kept apart from the layout so the
// book's chapters, the app's check-ins and the offers can be edited in one place.
// ─────────────────────────────────────────────────────────────────────────────

import { CONTACT } from "@/app/lib/config";

export const TITLE = "One Day at a Time";
export const SUBTITLE = "A self-love and health book, and the app that keeps it with you.";

/** The book is laid out as one day: each chapter is an hour you live through. */
export const CHAPTERS: { time: string; title: string; text: string }[] = [
  { time: "5:47 AM", title: "Wake Up Anyway", text: "You don't have to feel ready. You have to put your feet on the floor." },
  { time: "6:30 AM", title: "The Glass of Water Is the Whole Ceremony", text: "Small rituals beat big resolutions. Start with the one already in the kitchen." },
  { time: "7:15 AM", title: "Mirror Rules", text: "Talk to your reflection the way you would talk to your best friend on her worst day." },
  { time: "9:00 AM", title: "Feed Yourself Like Someone You Love", text: "Not a diet. A decision to stop skipping yourself." },
  { time: "11:20 AM", title: "Walk It Off, Literally", text: "Ten minutes outside will not fix your life. It will make the next hour lighter." },
  { time: "1:00 PM", title: "The Slump Is Not a Character Flaw", text: "Low energy is information, not a verdict on who you are." },
  { time: "3:33 PM", title: "Boundaries Are a Health Practice", text: "Every yes you didn't mean costs your body something. Start counting." },
  { time: "5:30 PM", title: "Move the Body You Have", text: "Not the one from the photos. The one carrying you right now." },
  { time: "7:00 PM", title: "Love That Doesn't Cost You Yourself", text: "The loves that heal you and the ones that only keep you busy." },
  { time: "9:00 PM", title: "The Shower Counts", text: "Some days the victory is small and it is still a victory." },
  { time: "10:45 PM", title: "Put the Phone in Another Room", text: "Rest is not a reward you earn. It's the ground everything stands on." },
  { time: "11:59 PM", title: "Tomorrow Can Wait", text: "You got through today. That was the whole assignment." },
];

/** The four kindnesses: what the book and the app come back to every day. */
export const PILLARS: { word: string; line: string; text: string }[] = [
  { word: "Body", line: "Water. Food. Movement.", text: "The basics, done gently and done daily, without punishment dressed up as discipline." },
  { word: "Mind", line: "One thought at a time.", text: "Catch the voice that calls you lazy, and answer it with what's true instead." },
  { word: "Heart", line: "Love that stays.", text: "Learn which relationships fill you and which only drain you, starting with the one you have with yourself." },
  { word: "Rest", line: "Permission granted.", text: "Sleep, stillness and the radical act of doing nothing on purpose." },
];

/** The daily check-in in the app. */
export const CHECKS: { id: string; label: string; hint: string }[] = [
  { id: "water", label: "Drink water", hint: "One full glass counts." },
  { id: "nourish", label: "Eat something real", hint: "Something that loves you back." },
  { id: "move", label: "Move for ten minutes", hint: "A walk, a stretch, a dance." },
  { id: "rest", label: "Rest on purpose", hint: "Five minutes of nothing at all." },
  { id: "kind", label: "Say one kind thing to yourself", hint: "Out loud, if you can." },
];

/** One line for each day; the app picks today's from the date. */
export const DAILY_LINES: string[] = [
  "You don't have to fix your whole life today. Just this hour.",
  "Drink the water. That's a love letter too.",
  "Rest is not quitting. It's how you keep going.",
  "You are allowed to start over at 3 p.m.",
  "Be the soft place you keep looking for.",
  "Progress you can't see is still progress.",
  "Today, choose the version of care you can actually keep.",
  "Your body is not a project. It's your home.",
  "Say no to one thing that costs you yourself.",
  "Small and steady will outlast big and burnt out.",
  "You made it to today. That counts.",
  "Love yourself like it's a habit, because it is one.",
  "Nobody gets it right every day. Just come back.",
  "Tomorrow can wait. Tonight, rest.",
];

/** MK's own lines from her published books, quoted word for word. */
export const QUOTES: { line: string; from: string }[] = [
  { line: "you take a shower and call it a victory because it is.", from: "Still Here, Still Hers" },
  { line: "confidence is a gift i am learning to give myself, since no one ever wrapped it for me.", from: "Make My Own Light" },
  { line: "you are not late. you are simply not on a schedule that was ever yours.", from: "The Meantime" },
  { line: "to be continued is just a longer way of saying i survived.", from: "Make My Own Light" },
  { line: "i know which loves are load-bearing and which are only decorative.", from: "Make My Own Light" },
];

export const APP_FEATURES: { title: string; text: string }[] = [
  { title: "A five-minute check-in", text: "Water, food, movement, rest and one kind sentence. Nothing more is asked of you." },
  { title: "Today's line", text: "A sentence from the book each morning, so the words are there when you need them." },
  { title: "Days, not streaks", text: "The app counts the days you showed up. Miss one and nothing resets. You just come back." },
  { title: "Private by design", text: "Your check-ins stay on your phone. No feed, no followers, no one keeping score." },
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
    note: "PDF and EPUB",
    points: ["All twelve hours", "Read it on any device", "Journal prompts after each chapter"],
    cta: "Reserve the ebook",
    href: mailto("Reserve: One Day at a Time (ebook)", ["Hi MK,", "", "Please save me a copy of the One Day at a Time ebook.", ""]),
  },
  {
    id: "bundle",
    name: "Book + App",
    price: "$44",
    note: "Paperback, plus the app",
    points: ["The paperback, shipped", "The companion app", "The ebook, free"],
    cta: "Reserve the bundle",
    href: mailto("Reserve: One Day at a Time (book + app)", ["Hi MK,", "", "Please save me the One Day at a Time paperback and app bundle.", ""]),
    featured: true,
  },
  {
    id: "app",
    name: "The App",
    price: "Early list",
    note: "Be the first in",
    points: ["The daily check-in", "Today's line, every morning", "Your days, kept private"],
    cta: "Join the early list",
    href: mailto("Early list: One Day at a Time app", ["Hi MK,", "", "Please add me to the early list for the One Day at a Time app.", ""]),
  },
];
