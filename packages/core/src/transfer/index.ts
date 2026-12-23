import { type DesignDocument, designDocumentSchema, migrateDocument } from '../schema';
import { fromBase64Url, toBase64Url } from './base64url';

const PERCENT_ESCAPE = /%([0-9A-F]{2})/g;

function utf8Bytes(text: string): number[] {
  // encodeURIComponent writes each UTF-8 byte as %XX, and plain characters are single bytes.
  return encodeURIComponent(text)
    .replace(PERCENT_ESCAPE, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))
    .split('')
    .map((character) => character.charCodeAt(0));
}

function utf8Text(bytes: number[]): string {
  const escaped = bytes.map((byte) => `%${byte.toString(16).padStart(2, '0')}`).join('');
  return decodeURIComponent(escaped);
}

export function encodeDocument(document: DesignDocument): string {
  return toBase64Url(utf8Bytes(JSON.stringify(document)));
}

/** Reads text made by `encodeDocument`. Returns null when it is damaged or not valid. */
export function decodeDocument(text: string): DesignDocument | null {
  try {
    const bytes = fromBase64Url(text);
    if (!bytes) return null;
    const result = designDocumentSchema.safeParse(migrateDocument(JSON.parse(utf8Text(bytes))));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
