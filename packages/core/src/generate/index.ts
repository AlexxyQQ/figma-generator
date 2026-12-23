import { resolveSeed } from '../color';
import { fixContrast } from '../contrast';
import type { DesignDocument, DesignSystem, Preset } from '../schema';
import { applyExactBrandColor } from './brand-color';
import { resolveChanges } from './changes';
import { assertSemanticColorsExist } from './check-semantic';
import { applyCornersToComponents, applyCornersToRadius } from './corners';
import { applyDensityToComponents, applyDensityToSpacing } from './density';
import { buildPalettes } from './palettes';
import { applyShadows } from './shadows';
import { buildTypography } from './typography';

/**
 * Turns a style and a user's changes into a finished design system.
 * It never changes its inputs, and the same inputs always give the same result.
 */
export function generate(preset: Preset, document: DesignDocument): DesignSystem {
  const changes = resolveChanges(preset, document);
  const palettes = buildPalettes(preset, changes);
  assertSemanticColorsExist(palettes, preset.semantic);
  // Material tones never aim to contain the exact color, so only OKLCH styles follow it.
  const semantic =
    preset.colorMethod === 'oklch'
      ? applyExactBrandColor(palettes, preset.semantic, resolveSeed(preset, changes, 'brand'))
      : preset.semantic;

  const designSystem: DesignSystem = {
    meta: {
      name: document.name,
      presetId: preset.id,
      presetName: preset.name,
      disclaimer: preset.disclaimer,
    },
    palettes,
    semantic: changes.fixContrast ? fixContrast(palettes, semantic) : semantic,
    spacing: applyDensityToSpacing(preset.spacing, changes.density),
    radius: applyCornersToRadius(preset.radius, changes.corners),
    shadows: applyShadows(preset.shadows, changes.shadows),
    typography: buildTypography(preset, changes),
    components: applyDensityToComponents(
      applyCornersToComponents(preset.components, changes.corners),
      changes.density,
    ),
  };
  return copyPlainData(designSystem);
}

/** The result must not share objects with the preset, or changing one would change the other. */
function copyPlainData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}
