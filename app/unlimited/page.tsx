import type { Metadata } from "next";
import UnlimitedApp from "./UnlimitedApp";

// "Me, Unlimited": a private life app (vision board, plan, letting go, daily
// check-in, journal, style, date nights, AI learning path). Shared by link only:
// absent from Nav, Footer and the sitemap, and kept out of search. Everything a
// visitor types stays in their own browser's localStorage; nothing is sent here.
export const metadata: Metadata = {
  title: "Me, Unlimited",
  description: "A private 2027 vision board, plan and journal.",
  alternates: { canonical: "/unlimited" },
  robots: { index: false, follow: false, nocache: true },
};

export default function UnlimitedPage() {
  return <UnlimitedApp />;
}
