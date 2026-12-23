// Save text as a file the person downloads. Browser-only.

export function downloadText(filename: string, text: string, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke on the next tick: Safari cancels downloads whose URL is revoked synchronously.
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}

/** Files people upload are read whole; refuse anything absurd before reading it. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export async function readTextFile(file: File, max = MAX_UPLOAD_BYTES): Promise<string> {
  if (file.size > max) throw new Error("That file is too big to be a backup from this app.");
  return file.text();
}
