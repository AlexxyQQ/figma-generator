import type { DesignSystem, ShadowLayer } from '@dsg/core';
import { keyOf, tagKey } from '../../keys';
import type { Run } from '../../report';
import { entriesOf } from '../../typed';

function toEffect(layer: ShadowLayer): DropShadowEffect {
  return {
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: layer.opacity },
    offset: { x: layer.x, y: layer.y },
    radius: layer.blur,
    spread: layer.spread,
    visible: true,
    blendMode: 'NORMAL',
  };
}

/** One effect style per shadow level. A level with no layers ("none") gets no style. */
export async function buildEffectStyles(
  designSystem: DesignSystem,
  run: Run,
): Promise<Map<string, EffectStyle>> {
  const existing = new Map<string, EffectStyle>();
  for (const style of await figma.getLocalEffectStylesAsync()) {
    const key = keyOf(style);
    if (key) existing.set(key, style);
  }
  const styles = new Map<string, EffectStyle>();
  for (const [name, layers] of entriesOf(designSystem.shadows)) {
    if (layers.length === 0) continue;
    const key = `effect-style:${name}`;
    run.seen.add(key);
    let style = existing.get(key);
    if (style) {
      run.report.updated += 1;
    } else {
      style = figma.createEffectStyle();
      style.name = `Shadow/${name}`;
      tagKey(style, key);
      run.report.created += 1;
    }
    style.effects = layers.map(toEffect);
    styles.set(name, style);
  }
  return styles;
}
