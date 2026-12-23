import { type DesignDocument, decodeDocument, encodeDocument } from '@dsg/core';
import { canOpen } from './changes';

const HASH_PREFIX = '#design=';

export type ShareLinkResult =
  | { status: 'none' }
  | { status: 'ok'; document: DesignDocument }
  | { status: 'damaged' }
  | { status: 'unknownStyle' };

export function createShareLink(document: DesignDocument): string {
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}${HASH_PREFIX}${encodeDocument(document)}`;
}

export function readShareLink(hash: string): ShareLinkResult {
  if (!hash.startsWith(HASH_PREFIX)) return { status: 'none' };
  const document = decodeDocument(hash.slice(HASH_PREFIX.length));
  if (!document) return { status: 'damaged' };
  if (!canOpen(document)) return { status: 'unknownStyle' };
  return { status: 'ok', document };
}

export function clearShareLink(): void {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}
