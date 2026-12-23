import { ICON_SIZES } from "@/app/_kit/icon-art";

// A manifest scoped to /unlimited, so "Add to Home Screen" installs this app
// on its own (full screen, its own icon) instead of the whole website. The
// site's root manifest (app/manifest.ts) is untouched.
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      id: "/unlimited",
      name: "Me, Unlimited",
      short_name: "Unlimited",
      description: "A private 2027 vision board, plan and journal.",
      start_url: "/unlimited",
      scope: "/unlimited",
      display: "standalone",
      orientation: "portrait",
      background_color: "#080808",
      theme_color: "#080808",
      icons: ICON_SIZES.flatMap((s) => [
        { src: `/unlimited/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "any" },
        { src: `/unlimited/app-icon/${s}`, sizes: `${s}x${s}`, type: "image/png", purpose: "maskable" },
      ]),
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
