import {
  type DesignDocument,
  DOCUMENT_VERSION,
  decodeDocument,
  encodeDocument,
  generate,
} from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { describe, expect, it } from 'vitest';
import { parseFigmaPayload, toFigmaPayload } from './index';

describe.each(PRESETS)('$name from style to Figma export', (preset) => {
  const document: DesignDocument = {
    schemaVersion: DOCUMENT_VERSION,
    name: 'Test',
    presetId: preset.id,
    variantId: 'default',
    presetVersion: preset.version,
    changes: { colors: { brand: '#ffc800' } },
  };

  it('survives a round trip through the export text', () => {
    const designSystem = generate(preset, document);
    expect(parseFigmaPayload(toFigmaPayload(designSystem))).toEqual({ ok: true, designSystem });
  });

  it('survives a round trip through a share link', () => {
    expect(decodeDocument(encodeDocument(document))).toEqual(document);
  });
});
