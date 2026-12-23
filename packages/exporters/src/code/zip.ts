import { strToU8, zipSync } from 'fflate';
import { safeFileName } from './safe-names';
import type { ExportFile } from './target';

/** Local time, so the zip stores the same date and time wherever it is made. */
const ZIP_TIME = new Date(1980, 0, 1);

function checkPath(path: string): void {
  const segments = path.split('/');
  const isSafe = segments.every((segment) => segment !== '' && segment !== '.' && segment !== '..');
  if (!isSafe || path.includes('\\') || path.includes('\0')) {
    throw new Error(`"${path}" is not a safe path inside an export`);
  }
}

/** One zip with every file inside a folder. The same files always give the same bytes. */
export function zipFiles(files: readonly ExportFile[], folderName: string): Uint8Array {
  const folder = safeFileName(folderName);
  const entries: Record<string, [Uint8Array, { mtime: Date }]> = {};
  for (const { path, content } of files) {
    checkPath(path);
    const entryName = `${folder}/${path}`;
    if (entryName in entries) throw new Error(`"${path}" appears twice in the export`);
    entries[entryName] = [strToU8(content), { mtime: ZIP_TIME }];
  }
  return zipSync(entries);
}
