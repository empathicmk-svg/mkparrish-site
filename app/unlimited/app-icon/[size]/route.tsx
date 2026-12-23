import { ImageResponse } from "next/og";
import { ICON_SIZES, IconArt, iconOptions } from "@/app/_kit/icon-art";

// Stable icon URLs for the web app manifest (/unlimited/app-icon/192, /512),
// rendered at build time.
export const dynamicParams = false;
export function generateStaticParams() {
  return ICON_SIZES.map((s) => ({ size: String(s) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const px = Number((await params).size);
  return new ImageResponse(<IconArt size={px} monogram="MU" />, await iconOptions(px));
}
