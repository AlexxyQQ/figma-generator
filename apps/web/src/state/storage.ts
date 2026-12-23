import { type DesignDocument, decodeDocument, encodeDocument } from '@dsg/core';
import { canOpen } from './changes';

const STORAGE_KEY = 'dsg:last-design';

/** Storage can be blocked or full, so every access is allowed to fail quietly. */
export function saveLastDesign(document: DesignDocument): void {
  try {
    localStorage.setItem(STORAGE_KEY, encodeDocument(document));
  } catch {
    // The design stays usable; it just will not be offered next time.
  }
}

export function loadLastDesign(): DesignDocument | null {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    const document = text ? decodeDocument(text) : null;
    return document && canOpen(document) ? document : null;
  } catch {
    return null;
  }
}
