import type { DesignSystem, ShadowLayer } from '@dsg/core';
import { hexToRgb } from '../../color';
import type { Run } from '../../report';
import { entriesOf } from '../../typed';
import { ensureStyle, indexStyles, noteLeftoverStyles } from './ensure-style';

function toEffect(layer: ShadowLayer): DropShadowEffect | InnerShadowEffect {
  return {
    type: layer.inset ? 'INNER_SHADOW' : 'DROP_SHADOW',
    color: { ...hexToRgb(layer.color), a: layer.opacity },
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
  const index = indexStyles(await figma.getLocalEffectStylesAsync());
  const styles = new Map<string, EffectStyle>();
  for (const [name, layers] of entriesOf(designSystem.shadows)) {
    if (layers.length === 0) continue;
    const style = ensureStyle(index, `effect-style:${name}`, `Shadow/${name}`, run, () =>
      figma.createEffectStyle(),
    );
    style.effects = layers.map(toEffect);
    styles.set(name, style);
  }
  noteLeftoverStyles(index, 'shadow', run);
  return styles;
}
