import type {
  Changes,
  Preset,
  TextSize,
  TypeStyle,
  TypeStyleTemplate,
  Typography,
  TypographyChanges,
} from '../schema';
import { ownOverride } from './changes';
import { chooseFamily } from './font-family';

const GRID = 4;
/** Styles larger than this shrink on phones. */
const LARGE_SIZE = 28;
const COMPACT_SHRINK = 0.75;
const LINE_HEIGHT_FACTOR = { tight: 0.9, normal: 1, relaxed: 1.15 } as const;

const halfPixel = (value: number) => Math.round(value * 2) / 2;

/** On the 4px grid, and never smaller than the text itself. */
function fitLineHeight(size: number, ratio: number): number {
  const onGrid = Math.round((size * ratio) / GRID) * GRID;
  return onGrid >= size ? onGrid : Math.ceil(size / GRID) * GRID;
}

/** Moves a text size to a new font size. Line height keeps its ratio and letter spacing grows with the size. */
function resize(from: TextSize, size: number, lineFactor = 1): TextSize {
  return {
    fontSize: size,
    lineHeight: fitLineHeight(size, (from.lineHeight / from.fontSize) * lineFactor),
    // Adding 0 turns -0 into 0.
    letterSpacing: Math.round((from.letterSpacing * size * 1000) / from.fontSize) / 1000 + 0,
  };
}

export function buildTypography(preset: Preset, changes: Changes): Typography {
  const { heading, body, mono } = preset.fonts;
  const families: Typography['families'] = {
    heading: chooseFamily('heading', heading, changes.headingFont),
    body: chooseFamily('body', body, changes.bodyFont),
    mono: chooseFamily('mono', mono, changes.monoFont),
  };
  const settings = changes.typography ?? {};
  const sizes = chooseSizes(preset, settings);
  const compactSizes = chooseCompactSizes(sizes.values());
  return {
    families,
    styles: preset.typography.styles.map((template) =>
      buildStyle(template, families, settings, sizes, compactSizes),
    ),
    roles: preset.typography.roles,
  };
}

/** New size per style id. Until a base size or ratio is chosen, the style keeps its hand-tuned scale. */
function chooseSizes(preset: Preset, settings: TypographyChanges): Map<string, number> {
  const { styles, roles } = preset.typography;
  const sizes = new Map(styles.map((style) => [style.id, style.value.fontSize]));
  if (settings.baseSize === undefined && settings.ratio === undefined) return sizes;

  const oldBase = sizes.get(roles.bodyMd);
  if (oldBase === undefined) {
    throw new Error('The role "bodyMd" points at a style that does not exist');
  }
  const base = halfPixel(settings.baseSize ?? oldBase);

  const isHeading = (style: TypeStyleTemplate) => style.value.font === 'heading';
  for (const group of [styles.filter(isHeading), styles.filter((style) => !isHeading(style))]) {
    const ratio = group.every(isHeading) ? settings.ratio : undefined;
    const original = [...new Set(group.map((style) => style.value.fontSize))].sort((a, b) => a - b);
    // Two steps must never end up with the same size.
    let previous = Number.NEGATIVE_INFINITY;
    const resized = new Map<number, number>();
    original.forEach((size, rank) => {
      const target = ratio === undefined ? (size * base) / oldBase : base * ratio ** (rank + 1);
      previous = Math.max(halfPixel(target), previous + 0.5);
      resized.set(size, previous);
    });
    for (const style of group) sizes.set(style.id, resized.get(style.value.fontSize) ?? 0);
  }
  return sizes;
}

/** Phone size per full size, for the large ones. */
function chooseCompactSizes(sizes: Iterable<number>): Map<number, number> {
  const compactSizes = new Map<number, number>();
  const large = [...new Set(sizes)].filter((size) => size > LARGE_SIZE).sort((a, b) => a - b);
  let previous = Number.NEGATIVE_INFINITY;
  for (const size of large) {
    previous = Math.max(halfPixel(size * COMPACT_SHRINK), LARGE_SIZE, previous + 0.5);
    compactSizes.set(size, previous);
  }
  return compactSizes;
}

function buildStyle(
  template: TypeStyleTemplate,
  families: Typography['families'],
  settings: TypographyChanges,
  sizes: Map<string, number>,
  compactSizes: Map<number, number>,
): TypeStyle {
  const { font, ...rest } = template.value;
  const { compact, ...style } = template;
  const lineFactor = LINE_HEIGHT_FACTOR[settings.lineHeight ?? 'normal'];
  const newSize = sizes.get(template.id) ?? rest.fontSize;
  const recalculated = settings.baseSize !== undefined || settings.ratio !== undefined;
  const refit = recalculated || settings.lineHeight !== undefined;

  let value = { ...rest, fontFamily: families[font].name };
  if (font === 'heading' && settings.headingWeight !== undefined) {
    value.fontWeight = settings.headingWeight;
  }
  if (refit) value = { ...value, ...resize(value, newSize, lineFactor) };

  let phone = compact;
  if (compact && refit) {
    const size = recalculated
      ? halfPixel((compact.fontSize * value.fontSize) / rest.fontSize)
      : compact.fontSize;
    phone = resize(compact, Math.min(size, value.fontSize), lineFactor);
  } else if (!compact) {
    const size = compactSizes.get(value.fontSize);
    if (size !== undefined && size < value.fontSize) phone = resize(value, size);
  }

  const result: TypeStyle = { ...style, value, ...(phone && { compact: phone }) };
  return applyOverride(result, ownOverride(settings.overrides, template.id));
}

function applyOverride(
  style: TypeStyle,
  override: NonNullable<TypographyChanges['overrides']>[string] | undefined,
): TypeStyle {
  if (override === undefined) return style;
  let { value, compact } = style;
  const { fontSize, ...direct } = override;
  if (fontSize !== undefined) {
    value = { ...value, ...resize(value, fontSize) };
    if (compact && compact.fontSize > fontSize) compact = resize(compact, fontSize);
  }
  return { ...style, value: { ...value, ...direct }, ...(compact && { compact }) };
}
