import { ImageResponse } from "next/og";
import { IconArt } from "./icon-art";

// Browser-tab icon for the couples app (the rest of the site keeps the MK favicon).
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<IconArt size={size.width} />, size);
}
