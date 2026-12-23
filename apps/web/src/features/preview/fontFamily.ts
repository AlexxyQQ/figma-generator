import { type DesignSystem, fontFallbackFor } from '@dsg/core';
import { isFontName } from './googleFonts';

/** A font name for inline styles. Names can come from a shared link, so odd ones are not used. */
export function fontFamilyCss(designSystem: DesignSystem, name: string): string {
  const fallback = fontFallbackFor(designSystem.typography, name);
  return isFontName(name) ? `"${name}", ${fallback}` : fallback;
}
