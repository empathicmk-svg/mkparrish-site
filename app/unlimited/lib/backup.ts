// Backup files for /unlimited: download the current state as JSON, and read a
// picked file. Browser-only. The format itself (envelope, versioning) lives in
// schema.ts.

import { downloadText, MAX_UPLOAD_BYTES, readTextFile } from "@/app/_kit/download";
import { serializeBackup, type AppState } from "./schema";
import { dayKey } from "./dates";

export function backupFileName(now = new Date()) {
  return `me-unlimited-backup-${dayKey(now)}.json`;
}

export function downloadBackup(state: AppState) {
  downloadText(backupFileName(), serializeBackup(state), "application/json");
}

/** Backups are a few MB at most (photos included); refuse anything absurd before reading it. */
export const MAX_BACKUP_BYTES = MAX_UPLOAD_BYTES;
export const readBackupFile = (file: File) => readTextFile(file, MAX_BACKUP_BYTES);
