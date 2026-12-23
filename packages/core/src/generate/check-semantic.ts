import { resolveColor } from '../contrast';
import type { DesignSystem } from '../schema';
import { THEME_MODES } from '../schema';

/** Fails early, naming the role, when a preset points at a shade its palette does not have. */
export function assertSemanticColorsExist(
  palettes: DesignSystem['palettes'],
  semantic: DesignSystem['semantic'],
): void {
  for (const mode of THEME_MODES) {
    for (const [role, ref] of Object.entries(semantic[mode])) {
      try {
        resolveColor(palettes, ref);
      } catch {
        throw new Error(
          `Preset color "${role}" (${mode}) points at ${ref.palette}.${ref.step}, which does not exist`,
        );
      }
    }
  }
}
