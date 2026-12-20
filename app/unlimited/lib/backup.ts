// Backup files: download the current state as JSON, and read a picked file.
// Browser-only. The format itself (envelope, versioning) lives in schema.ts.

import { serializeBackup, type AppState } from "./schema";
import { dayKey } from "./dates";

export function backupFileName(now = new Date()) {
  return `me-unlimited-backup-${dayKey(now)}.json`;
}

export function downloadBackup(state: AppState) {
  const blob = new Blob([serializeBackup(state)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = backupFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke on the next tick: Safari cancels downloads whose URL is revoked synchronously.
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}

/** Backups are a few MB at most (photos included); refuse anything absurd before reading it. */
export const MAX_BACKUP_BYTES = 25 * 1024 * 1024;

export async function readBackupFile(file: File): Promise<string> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error("That file is too big to be a backup from this app.");
  return file.text();
}
