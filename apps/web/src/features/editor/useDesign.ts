import { checkContrast, type DesignDocument, type DesignSystem, generate } from '@dsg/core';
import { findPreset } from '@dsg/presets';
import { useMemo } from 'react';

/** Builds the design for a document. Returns null when the style or its data cannot be used. */
export function useDesign(document: DesignDocument) {
  return useMemo(() => {
    const preset = findPreset(document.presetId);
    if (!preset) return null;
    try {
      const designSystem: DesignSystem = generate(preset, document);
      const problems = checkContrast(designSystem).filter((result) => !result.passes);
      return { preset, designSystem, problems };
    } catch {
      return null;
    }
  }, [document]);
}
