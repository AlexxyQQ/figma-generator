import type { DesignSystem } from '@dsg/core';

/** Names can come from a share link, so only plain family names are ever requested. */
const PLAIN_FAMILY = /^[A-Za-z0-9][A-Za-z0-9 ]{0,98}$/;

/** One Google Fonts stylesheet address per font in use, with the weights the style uses. */
export function googleFontUrls({ typography }: DesignSystem): string[] {
  const weights = new Map<string, Set<number>>();
  for (const { value } of typography.styles) {
    const family = value.fontFamily.trim();
    if (!PLAIN_FAMILY.test(family)) continue;
    weights.set(family, (weights.get(family) ?? new Set()).add(value.fontWeight));
  }
  return [...weights].map(([family, used]) => {
    const axis = [...used].sort((a, b) => a - b).join(';');
    return `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${axis}&display=swap`;
  });
}
