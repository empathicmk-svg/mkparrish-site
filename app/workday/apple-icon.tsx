import { ImageResponse } from "next/og";
import { IconArt, iconOptions } from "@/app/_kit/icon-art";

// Home Screen icon when the planner is added from Safari on iPhone.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(<IconArt size={size.width} monogram="WD" />, await iconOptions(size.width));
}
