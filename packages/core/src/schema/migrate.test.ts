import { describe, expect, it } from 'vitest';
import { decodeDocument, encodeDocument } from '../transfer';
import links from '../transfer/fixtures/v1-links.json';
import { DOCUMENT_VERSION } from './document';
import { migrateDocument } from './migrate';

describe('share links made with version 1', () => {
  it.each(links)('$name still opens with its settings', ({ name, text }) => {
    const document = decodeDocument(text);
    expect(document?.schemaVersion).toBe(DOCUMENT_VERSION);
    expect(`${document?.presetId}/${document?.variantId}`).toBe(name.replace(/\/\w+$/, ''));
    expect(document?.changes.colors?.brand).toBe(name.endsWith('changed') ? '#ff6600' : undefined);
    expect(document && decodeDocument(encodeDocument(document))).toEqual(document);
  });
});

describe('migrateDocument', () => {
  it('leaves current, newer and unknown data alone', () => {
    for (const data of [
      { schemaVersion: DOCUMENT_VERSION },
      { schemaVersion: 99 },
      null,
      [],
      'x',
    ]) {
      expect(migrateDocument(data)).toBe(data);
    }
  });

  it('does not change its input', () => {
    const old = { schemaVersion: 1, name: 'Old' };
    expect(migrateDocument(old)).toEqual({ schemaVersion: 2, name: 'Old' });
    expect(old.schemaVersion).toBe(1);
  });
});
