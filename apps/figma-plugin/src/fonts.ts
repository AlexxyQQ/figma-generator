import { addWarning, type Run } from './report';

const FALLBACK_FAMILY = 'Inter';

/** Keys are style names in lower case without spaces, so "Semi Bold" and "SemiBold" both match. */
const WEIGHT_BY_STYLE: Record<string, number> = {
  thin: 100,
  hairline: 100,
  extralight: 200,
  ultralight: 200,
  light: 300,
  regular: 400,
  normal: 400,
  book: 400,
  medium: 500,
  semibold: 600,
  demibold: 600,
  bold: 700,
  extrabold: 800,
  ultrabold: 800,
  heavy: 800,
  black: 900,
};

/** Italic styles are skipped: the design system has no italic setting. */
export function weightOfStyle(style: string): number | undefined {
  const key = style.toLowerCase().replace(/[\s_-]/g, '');
  if (key.includes('italic') || key.includes('oblique')) return undefined;
  return WEIGHT_BY_STYLE[key];
}

export interface StyleChoice {
  style: string;
  weight: number;
}

export function nearestStyle(styles: readonly string[], weight: number): StyleChoice | undefined {
  const choices = styles.flatMap((style) => {
    const known = weightOfStyle(style);
    return known === undefined ? [] : [{ style, weight: known }];
  });
  choices.sort(
    (a, b) => Math.abs(a.weight - weight) - Math.abs(b.weight - weight) || a.weight - b.weight,
  );
  return choices[0];
}

export interface FontResolver {
  resolve(family: string, weight: number): FontName;
  /** Loads every font that was resolved, plus Inter Regular because new text nodes start with it. */
  loadAll(): Promise<void>;
}

export async function createFontResolver(run: Run): Promise<FontResolver> {
  const stylesByFamily = new Map<string, string[]>();
  for (const { fontName } of await figma.listAvailableFontsAsync()) {
    const styles = stylesByFamily.get(fontName.family) ?? [];
    styles.push(fontName.style);
    stylesByFamily.set(fontName.family, styles);
  }
  const resolved = new Map<string, FontName>();

  function resolve(family: string, weight: number): FontName {
    const cacheKey = `${family}/${weight}`;
    const cached = resolved.get(cacheKey);
    if (cached) return cached;

    const available = stylesByFamily.get(family);
    if (!available) {
      if (family === FALLBACK_FAMILY)
        throw new Error('The font Inter is not available in this file.');
      addWarning(run, `The font "${family}" is not available in Figma. Inter is used instead.`);
      const fallback = resolve(FALLBACK_FAMILY, weight);
      resolved.set(cacheKey, fallback);
      return fallback;
    }
    const choice = nearestStyle(available, weight);
    if (!choice) throw new Error(`The font "${family}" has no regular upright style to use.`);
    if (choice.weight !== weight) {
      addWarning(
        run,
        `"${family}" has no weight ${weight}. The nearest style, ${choice.style}, is used.`,
      );
    }
    const fontName = { family, style: choice.style };
    resolved.set(cacheKey, fontName);
    return fontName;
  }

  async function loadAll(): Promise<void> {
    const inter = stylesByFamily.get(FALLBACK_FAMILY)?.includes('Regular');
    if (!inter) throw new Error('The font Inter Regular is not available in this file.');
    const fonts = new Map<string, FontName>([
      [`${FALLBACK_FAMILY}/Regular`, { family: FALLBACK_FAMILY, style: 'Regular' }],
    ]);
    for (const font of resolved.values()) fonts.set(`${font.family}/${font.style}`, font);
    await Promise.all([...fonts.values()].map((font) => figma.loadFontAsync(font)));
  }

  return { resolve, loadAll };
}
