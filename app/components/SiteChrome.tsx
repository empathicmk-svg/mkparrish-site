"use client";

import { usePathname } from "next/navigation";

/**
 * Hides the marketing chrome (nav, footer, drawers, popups) on standalone
 * routes. `/links` is the Instagram/TikTok link-in-bio page and should open as
 * a single clean card; `/natures-value`, `/ideals` and `/adp` are private pitch
 * pages linked from resumes; `/unlimited` and `/workday` are private planner apps; `/one-day-at-a-time/app`
 * is the full-screen couples app.
 */
const BARE_ROUTES = ["/adp", "/ideals", "/links", "/natures-value", "/one-day-at-a-time/app", "/unlimited", "/workday"];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  return bare ? null : <>{children}</>;
}
