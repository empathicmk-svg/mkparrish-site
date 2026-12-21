// The app icon, drawn once and rendered at every size by next/og: two pink suns
// rising over a horizon on black, the same picture as the app's sky.

export const ICON_SIZES = [192, 512] as const;

export function IconArt({ size }: { size: number }) {
  const sun = size * 0.3;
  const glow = (left: number) => ({
    position: "absolute" as const,
    left: left - sun / 2,
    top: size * 0.62 - sun / 2,
    width: sun,
    height: sun,
    borderRadius: sun,
    background: "radial-gradient(circle, #fff4f8 0%, #ffb5d0 45%, #d94f7c 100%)",
  });
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#080808" }}>
      <div style={glow(size * 0.4)} />
      <div style={glow(size * 0.6)} />
      <div style={{ position: "absolute", left: 0, top: size * 0.62, width: size, height: size * 0.38, background: "#080808", borderTop: `${Math.max(2, size * 0.012)}px solid #ffb5d0` }} />
    </div>
  );
}
