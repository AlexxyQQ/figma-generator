import { describe, expect, it } from 'vitest';
import type { Changes } from '../schema';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { radiusFor, spacingFor } from '../tokens';
import { generate } from './index';

function withVariant(changes: Changes) {
  const preset = cloneData(fixturePreset);
  const variant = preset.variants[0];
  if (variant) variant.changes = changes;
  return preset;
}

describe('precedence', () => {
  it('lets the user change one field without wiping the variant', () => {
    const preset = withVariant({
      typography: { headingWeight: 300, overrides: { display: { fontSize: 50, fontWeight: 200 } } },
    });
    const result = generate(
      preset,
      documentWith({
        typography: { lineHeight: 'relaxed', overrides: { display: { fontSize: 60 } } },
      }),
    ).typography.styles;
    const display = result.find((style) => style.id === 'display');
    expect(display?.value).toMatchObject({ fontSize: 60, fontWeight: 200 });
    expect(result.find((style) => style.id === 'headingLg')?.value.fontWeight).toBe(300);
  });

  it('merges spacing overrides per step', () => {
    const preset = withVariant({ spacing: { base: 8, overrides: { sm: 10 } } });
    const system = generate(preset, documentWith({ spacing: { overrides: { md: 20 } } }));
    expect(spacingFor(system, 'sm')).toBe(10);
    expect(spacingFor(system, 'md')).toBe(20);
    expect(spacingFor(system, 'lg')).toBe(32);
  });

  it('applies the global setting before a single override, for radius too', () => {
    const preset = withVariant({ corners: 'large', radius: { overrides: { sm: 2 } } });
    const system = generate(preset, documentWith({ radius: { overrides: { md: 5 } } }));
    expect(radiusFor(system, 'sm')).toBe(2);
    expect(radiusFor(system, 'md')).toBe(5);
    expect(radiusFor(system, 'lg')).toBe(18);
  });

  it('ignores unknown radius ids', () => {
    const overrides = JSON.parse('{"nope":1,"__proto__":1,"constructor":1,"toString":1}');
    expect(generate(fixturePreset, documentWith({ radius: { overrides } })).radius).toEqual(
      fixturePreset.radius,
    );
  });

  it('keeps shadow color and inset when shadows are scaled', () => {
    const preset = cloneData(fixturePreset);
    preset.shadows.sm = [
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.2, color: '#112233', inset: true },
    ];
    const layer = generate(preset, documentWith({ shadows: 'strong' })).shadows.sm[0];
    expect(layer).toMatchObject({ color: '#112233', inset: true, opacity: 0.35 });
  });
});
