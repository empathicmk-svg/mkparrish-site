import type { Metadata, Viewport } from "next";
import WorkdayApp from "./WorkdayApp";

// "Workday": a private planner for organizing work (Organized Therapy by
// default) that puts the day's calendar, client projects and the personal
// budget in one place. Shared by link only: absent from Nav, Footer and the
// sitemap, and kept out of search. Everything typed stays in the visitor's own
// browser storage; nothing is sent here. See ./README.md.
export const metadata: Metadata = {
  title: "Workday",
  description: "A private day planner: calendar, client projects and budget in one place.",
  alternates: { canonical: "/workday" },
  robots: { index: false, follow: false, nocache: true },
  manifest: "/workday/app.webmanifest",
  appleWebApp: { capable: true, title: "Workday", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function WorkdayPage() {
  return <WorkdayApp />;
}
