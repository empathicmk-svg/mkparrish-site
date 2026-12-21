// Turn a picked photo into a small JPEG data URL for a vision board tile.
// Photos from a phone are often 3–12 MB; localStorage holds about 5 MB in
// total, so every photo is scaled to fit MAX_EDGE and re-encoded.

export const MAX_EDGE = 900;
export const JPEG_QUALITY = 0.82;
const ACCEPTED = /^image\/(jpeg|png|webp|gif|heic|heif)$/;

export class ImageError extends Error {}

export async function photoToDataUrl(file: File): Promise<string> {
  if (file.type && !ACCEPTED.test(file.type)) throw new ImageError("Choose a photo (JPEG, PNG, WebP or HEIC).");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode().catch(() => {
      throw new ImageError("This browser couldn't open that photo. Try a JPEG or PNG.");
    });
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ImageError("This browser couldn't resize the photo.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  } finally {
    URL.revokeObjectURL(url);
  }
}
