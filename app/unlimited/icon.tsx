import { ImageResponse } from "next/og";
import { IconArt, iconOptions } from "./lib/icon-art";

// Browser-tab icon for /unlimited (the rest of the site keeps the MK favicon).
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<IconArt size={size.width} />, await iconOptions(size.width));
}
