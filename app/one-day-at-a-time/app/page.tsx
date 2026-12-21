import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/app/lib/config";
import CouplesApp from "./CouplesApp";
import "./couples-app.css";

// The full One Day at a Time couples app: full screen, without the site's nav,
// installable on its own. Everything is saved in the visitor's browser only.
export const metadata: Metadata = {
  title: "One Day at a Time: The App for Two",
  description: "A daily love and health check-in for couples: five kindnesses each, a question for two and sealed notes.",
  alternates: { canonical: `${SITE_URL}/one-day-at-a-time/app` },
  manifest: "/one-day-at-a-time/app/app.webmanifest",
  appleWebApp: { capable: true, title: "One Day", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function OneDayAppPage() {
  return <CouplesApp />;
}
