import { describe, expect, it } from 'vitest';
import { type DesignDocument, DOCUMENT_VERSION } from '../schema';
import { cloneData } from '../testing/fixture-preset';
import { decodeDocument, encodeDocument } from './index';

const document: DesignDocument = {
  schemaVersion: DOCUMENT_VERSION,
  name: 'Café ☕ 設計 🎨',
  presetId: 'minimal',
  variantId: 'default',
  presetVersion: 1,
  changes: { colors: { brand: '#ffc800' }, corners: 'pill', fixContrast: true },
};

describe('encodeDocument and decodeDocument', () => {
  it('round trips a document with non-ASCII text', () => {
    expect(decodeDocument(encodeDocument(document))).toEqual(document);
  });

  it('produces URL-safe text', () => {
    expect(encodeDocument(document)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('is deterministic', () => {
    expect(encodeDocument(document)).toBe(encodeDocument(cloneData(document)));
  });

  it.each([
    ['empty text', ''],
    ['random text', 'not a document!'],
    ['bad length', 'abcde'],
    ['valid base64 of non-JSON', 'aGVsbG8'],
    ['valid JSON of the wrong shape', 'eyJhIjoxfQ'],
  ])('returns null for %s', (_label, text) => {
    expect(decodeDocument(text)).toBeNull();
  });

  it('returns null for a truncated link', () => {
    const text = encodeDocument(document);
    expect(decodeDocument(text.slice(0, text.length - 7))).toBeNull();
  });

  it('returns null when a color inside is invalid', () => {
    const bad = { ...document, changes: { colors: { brand: '#f87c4' } } };
    const text = encodeDocument(bad as unknown as DesignDocument);
    expect(decodeDocument(text)).toBeNull();
  });

  it('returns null for invalid UTF-8 bytes', () => {
    expect(decodeDocument('_-8')).toBeNull();
  });
});
