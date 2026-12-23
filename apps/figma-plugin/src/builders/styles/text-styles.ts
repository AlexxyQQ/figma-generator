import type { DesignSystem } from '@dsg/core';
import type { FontResolver } from '../../fonts';
import { keyOf, tagKey } from '../../keys';
import { TEXT_STYLE_LABELS } from '../../names';
import type { Run } from '../../report';
import { entriesOf } from '../../typed';

/** Picks the real font for every text style. Call before loading fonts. */
export function resolveTextFonts(
  designSystem: DesignSystem,
  fonts: FontResolver,
): Map<string, FontName> {
  const resolved = new Map<string, FontName>();
  for (const [name, style] of entriesOf(designSystem.typography)) {
    resolved.set(name, fonts.resolve(style.fontFamily, style.fontWeight));
  }
  return resolved;
}

/** Fonts must already be loaded. */
export async function buildTextStyles(
  designSystem: DesignSystem,
  fontNames: Map<string, FontName>,
  run: Run,
): Promise<Map<string, TextStyle>> {
  const existing = new Map<string, TextStyle>();
  for (const style of await figma.getLocalTextStylesAsync()) {
    const key = keyOf(style);
    if (key) existing.set(key, style);
  }
  const styles = new Map<string, TextStyle>();
  for (const [name, spec] of entriesOf(designSystem.typography)) {
    const key = `text-style:${name}`;
    run.seen.add(key);
    let style = existing.get(key);
    if (style) {
      run.report.updated += 1;
    } else {
      style = figma.createTextStyle();
      style.name = TEXT_STYLE_LABELS[name] ?? name;
      tagKey(style, key);
      run.report.created += 1;
    }
    const fontName = fontNames.get(name);
    if (!fontName) throw new Error(`No font was chosen for the text style "${name}".`);
    style.fontName = fontName;
    style.fontSize = spec.fontSize;
    style.lineHeight = { unit: 'PIXELS', value: spec.lineHeight };
    style.letterSpacing = { unit: 'PIXELS', value: spec.letterSpacing };
    styles.set(name, style);
  }
  return styles;
}
