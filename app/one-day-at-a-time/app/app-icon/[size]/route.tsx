import { ImageResponse } from "next/og";
import { ICON_SIZES, IconArt } from "../../icon-art";

// Stable icon URLs for the web app manifest, rendered at build time.
export const dynamicParams = false;
export function generateStaticParams() {
  return ICON_SIZES.map((s) => ({ size: String(s) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const px = Number((await params).size);
  return new ImageResponse(<IconArt size={px} />, { width: px, height: px });
}
