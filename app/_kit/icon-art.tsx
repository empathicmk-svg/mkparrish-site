// App icons for the private apps, rendered at every size by next/og: the MK
// signature gradient, full bleed (square, like the brand), with an obsidian
// two-letter monogram in Bebas Neue. The font is vendored in ./assets (SIL
// OFL), so icon builds never depend on the network.

import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ICON_SIZES = [192, 512] as const;

let font: Promise<Buffer> | null = null;
const bebas = () => (font ??= readFile(join(process.cwd(), "app/_kit/assets/BebasNeue-Regular.ttf")));

export async function iconOptions(px: number) {
  return { width: px, height: px, fonts: [{ name: "Bebas Neue", data: await bebas(), style: "normal" as const, weight: 400 as const }] };
}

export function IconArt({ size, monogram }: { size: number; monogram: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #FFE0EC 0%, #FFB5D0 38%, #F58CAD 70%, #D94F7C 100%)",
        color: "#080808",
        fontFamily: "Bebas Neue",
        fontSize: size * 0.56,
        lineHeight: 1,
        letterSpacing: size * 0.01,
        paddingTop: size * 0.06, // Bebas sits high in its em box; this centres it optically.
      }}
    >
      {monogram}
    </div>
  );
}
