import { ICON_SIZES } from "../icon-art";

// A manifest scoped to the couples app, so "Add to Home Screen" installs just
// the app (full screen, its own icon) instead of the whole website.
export const dynamic = "force-static";

const BASE = "/one-day-at-a-time/app";

export function GET() {
  return Response.json(
    {
      id: BASE,
      name: "One Day at a Time",
      short_name: "One Day",
      description: "A daily love and health check-in for couples.",
      start_url: BASE,
      scope: BASE,
      display: "standalone",
      orientation: "portrait",
      background_color: "#050505",
      theme_color: "#050505",
      icons: ICON_SIZES.flatMap((s) => [
        { src: `${BASE}/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "any" },
        { src: `${BASE}/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "maskable" },
      ]),
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
