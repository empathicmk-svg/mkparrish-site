import { ICON_SIZES } from "@/app/_kit/icon-art";

// A manifest scoped to /workday, so "Add to Home Screen" installs the planner
// on its own (full screen, its own icon) instead of the whole website.
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      id: "/workday",
      name: "Workday",
      short_name: "Workday",
      description: "A private day planner: calendar, client projects and budget in one place.",
      start_url: "/workday",
      scope: "/workday",
      display: "standalone",
      orientation: "portrait",
      background_color: "#080808",
      theme_color: "#080808",
      icons: ICON_SIZES.flatMap((s) => [
        { src: `/workday/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "any" },
        { src: `/workday/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "maskable" },
      ]),
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
