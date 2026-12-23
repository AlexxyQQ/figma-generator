import type { DesignSystem, SemanticRole, ThemeMode } from '../schema';
import { THEME_MODES } from '../schema';
import { CONTRAST_RULES } from './pairs';
import { contrastRatio } from './ratio';
import { resolveColor } from './resolve-color';

export interface ContrastResult {
  mode: ThemeMode;
  foreground: SemanticRole;
  background: SemanticRole;
  ratio: number;
  /** 4.5 for text, 3 for borders and other non-text parts. */
  required: number;
  passes: boolean;
}

export function checkContrast(designSystem: DesignSystem): ContrastResult[] {
  const { palettes, semantic } = designSystem;
  return THEME_MODES.flatMap((mode) =>
    CONTRAST_RULES.flatMap(({ foreground, backgrounds, required }) =>
      backgrounds.map((background) => {
        const ratio = contrastRatio(
          resolveColor(palettes, semantic[mode][foreground]),
          resolveColor(palettes, semantic[mode][background]),
        );
        return { mode, foreground, background, ratio, required, passes: ratio >= required };
      }),
    ),
  );
}
