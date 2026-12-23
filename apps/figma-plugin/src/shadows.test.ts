import type { DesignSystem } from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { hexToRgb } from './color';
import { byKey, makeDesignSystem, runPlugin, setup } from './testing/scenario';

const base = makeDesignSystem();

function withShadow(layers: DesignSystem['shadows']['md']): DesignSystem {
  return { ...base, shadows: { ...base.shadows, md: layers } };
}

describe('shadow styles', () => {
  it('uses the color of each layer', async () => {
    const fake = setup();
    await runPlugin(
      withShadow([
        { x: 1, y: 2, blur: 8, spread: -1, opacity: 0.25, color: '#102030', inset: false },
      ]),
    );
    const [effect] = byKey(fake.styles, 'effect-style:md').effects as {
      type: string;
      color: { r: number; g: number; b: number; a: number };
      offset: { x: number; y: number };
      radius: number;
      spread: number;
    }[];
    expect(effect?.type).toBe('DROP_SHADOW');
    expect(effect?.color).toEqual({ ...hexToRgb('#102030'), a: 0.25 });
    expect([effect?.offset, effect?.radius, effect?.spread]).toEqual([{ x: 1, y: 2 }, 8, -1]);
  });

  it('makes an inset layer an inner shadow, in the order the layers are listed', async () => {
    const fake = setup();
    await runPlugin(
      withShadow([
        { x: 0, y: 1, blur: 3, spread: 0, opacity: 0.1, color: '#000000', inset: false },
        { x: 0, y: 2, blur: 4, spread: 0, opacity: 0.2, color: '#ffffff', inset: true },
      ]),
    );
    const effects = byKey(fake.styles, 'effect-style:md').effects as { type: string }[];
    expect(effects.map((effect) => effect.type)).toEqual(['DROP_SHADOW', 'INNER_SHADOW']);
  });

  it('changes an existing style in place when the shadow changes', async () => {
    const fake = setup();
    await runPlugin(base);
    const style = byKey(fake.styles, 'effect-style:md');
    await runPlugin(
      withShadow([{ x: 0, y: 9, blur: 9, spread: 0, opacity: 0.5, color: '#000000', inset: true }]),
    );
    expect(byKey(fake.styles, 'effect-style:md')).toBe(style);
    expect(style.effects).toHaveLength(1);
  });

  it('makes no style for a level with no layers', async () => {
    const fake = setup();
    await runPlugin(withShadow([]));
    expect(fake.styles.some((style) => style.getPluginData('dsg.key') === 'effect-style:md')).toBe(
      false,
    );
  });
});
