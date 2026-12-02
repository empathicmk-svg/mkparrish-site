'use client';

import { usePathname } from "next/navigation";

/**
 * Hides the marketing chrome (nav, footer, drawers, popups) on standalone
 * tool routes. `/desk` is a full-screen app with its own bottom tab bar; the
 * site's mobile nav overlaps it and the lead-capture modal covers it, so the
 * page is unusable on a phone with the chrome rendered. `/links` is the
 * Instagram/TikTok link-in-bio page and should open as a single clean card;
 * `/test-drive` is the Mercedes-Benz booking page it links to; `/natures-value`,
 * `/adp` and `/organized-therapy` are private pitch pages linked from resumes;
 * `/libi` is the LIBI dinner QR-code entry page.
 */
const BARE_ROUTES = ["/adp", "/desk", "/ideals", "/libi", "/links", "/natures-value", "/organized-therapy", "/test-drive"];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = BARE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
  return bare ? null : <>{children}</>;
}
