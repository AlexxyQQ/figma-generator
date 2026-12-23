import type { DesignSystem } from '@dsg/core';
import { useEffect } from 'react';

export const CURATED_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Nunito Sans',
  'Work Sans',
  'DM Sans',
  'Manrope',
  'Source Sans 3',
  'IBM Plex Sans',
  'Space Grotesk',
  'Playfair Display',
  'Merriweather',
  'Lora',
  'DM Serif Display',
  'JetBrains Mono',
] as const;

/** Names can come from a shared link, so only plain family names are ever requested. */
const SAFE_FAMILY = /^[A-Za-z0-9][A-Za-z0-9 ]{0,98}$/;

export function isFontName(name: string): boolean {
  return SAFE_FAMILY.test(name);
}

function fontStylesheetUrl(family: string, weights: readonly number[]): string | null {
  const name = family.trim();
  if (!isFontName(name)) return null;
  const url = new URL('https://fonts.googleapis.com/css2');
  const axis = weights.length > 0 ? `:wght@${[...weights].sort((a, b) => a - b).join(';')}` : '';
  // URLSearchParams would encode ":" and "@", which Google Fonts does not accept.
  url.search = `family=${encodeURIComponent(name).replace(/%20/g, '+')}${axis}&display=swap`;
  return url.toString();
}

function fontRequests(designSystems: readonly DesignSystem[]): Map<string, number[]> {
  const requests = new Map<string, Set<number>>();
  for (const designSystem of designSystems) {
    for (const { value: style } of designSystem.typography.styles) {
      const weights = requests.get(style.fontFamily) ?? new Set<number>();
      weights.add(style.fontWeight);
      requests.set(style.fontFamily, weights);
    }
  }
  return new Map([...requests].map(([family, weights]) => [family, [...weights]]));
}

function addStylesheet(family: string, weights: readonly number[]): void {
  const id = `google-font-${family}-${weights.join('-')}`;
  const href = fontStylesheetUrl(family, weights);
  if (!href || document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  // Some families lack the requested weights; asking again without weights always works.
  link.onerror = () => {
    link.onerror = null;
    link.href = fontStylesheetUrl(family, []) ?? href;
  };
  document.head.append(link);
}

/** Loads the fonts a design uses from Google Fonts. This is a request to a third party. */
export function useGoogleFonts(designSystems: readonly DesignSystem[]): void {
  useEffect(() => {
    for (const [family, weights] of fontRequests(designSystems)) addStylesheet(family, weights);
  }, [designSystems]);
}
