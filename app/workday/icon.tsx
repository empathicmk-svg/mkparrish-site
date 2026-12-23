import { ImageResponse } from "next/og";
import { IconArt, iconOptions } from "@/app/_kit/icon-art";

// Browser-tab icon for /workday.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<IconArt size={size.width} monogram="WD" />, await iconOptions(size.width));
}
