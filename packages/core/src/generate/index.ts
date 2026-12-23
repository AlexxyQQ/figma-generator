import { resolveSeed } from '../color';
import { defaultLooks } from '../component-looks';
import { fixContrast } from '../contrast';
import type { Changes, DesignDocument, DesignSystem, Preset } from '../schema';
import { applyExactBrandColor } from './brand-color';
import { resolveChanges } from './changes';
import { assertSemanticColorsExist } from './check-semantic';
import { applyCornersToComponents, buildRadius } from './corners';
import { applyDensityToComponents } from './density';
import { applyLayoutChanges } from './layout';
import { mergeLooks } from './looks';
import { buildPalettes, isRecolored } from './palettes';
import { applyShadows } from './shadows';
import { buildSpacing } from './spacing';
import { buildTypography } from './typography';

/**
 * Turns a style and a user's changes into a finished design system.
 * It never changes its inputs, and the same inputs always give the same result.
 */
export function generate(preset: Preset, document: DesignDocument): DesignSystem {
  const changes = resolveChanges(preset, document);
  const palettes = buildPalettes(preset, changes);
  assertSemanticColorsExist(palettes, preset.semantic);
  const semantic = followsExactBrand(preset, changes)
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
    spacing: buildSpacing(preset.spacing, changes),
    radius: buildRadius(preset.radius, changes),
    layout: applyLayoutChanges(preset.layout, changes.layout),
    shadows: applyShadows(preset.shadows, changes.shadows),
    typography: buildTypography(preset, changes),
    motion: preset.motion,
    border: preset.border,
    looks: mergeLooks(defaultLooks(preset.components.inputStyle), preset.looks),
    components: applyDensityToComponents(
      applyCornersToComponents(preset.components, changes.corners),
      changes.density,
    ),
  };
  return copyPlainData(designSystem);
}

/**
 * OKLCH palettes and recolored fixed palettes hold the exact brand color. Material tones never aim
 * to, and an untouched fixed palette is the style's own.
 */
function followsExactBrand(preset: Preset, changes: Changes): boolean {
  if (preset.colorMethod === 'oklch') return true;
  return preset.colorMethod === 'fixed' && isRecolored(preset, changes, 'brand');
}

/** The result must not share objects with the preset, or changing one would change the other. */
function copyPlainData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}
