import { resolveColor, type SemanticRole } from '@dsg/core';
import { radiusFor, spacingFor } from '@dsg/core/tokens';
import { describe, expect, it } from 'vitest';
import { hexToRgb } from './color';
import type { FakeVariable } from './testing/fake-variables';
import { byKey, keyOf, makeDesignSystem, runPlugin, setup } from './testing/scenario';

const designSystem = makeDesignSystem({ colors: { brand: '#ffc800' } });

async function run() {
  const fake = setup();
  await runPlugin(designSystem);
  return fake;
}

function aliasTarget(fake: ReturnType<typeof setup>, value: unknown): FakeVariable {
  const id = (value as { id: string }).id;
  const target = fake.variableList.find((variable) => variable.id === id);
  if (!target) throw new Error('Alias points at nothing');
  return target;
}

describe('primitive variables', () => {
  it('has one color per palette step, in a Primitives collection', async () => {
    const fake = await run();
    const collection = byKey(fake.collections, 'primitives');
    expect(collection.name).toBe('Primitives');
    for (const [palette, steps] of Object.entries(designSystem.palettes)) {
      for (const [step, hex] of Object.entries(steps)) {
        const variable = byKey(fake.variableList, `primitive:${palette}/${step}`);
        expect(variable.name).toBe(`${palette}/${step}`);
        expect(variable.collection).toBe(collection);
        expect(variable.valuesByMode[collection.defaultModeId]).toEqual(hexToRgb(hex));
      }
    }
  });

  it('sets web code syntax that matches the CSS names', async () => {
    const fake = await run();
    expect(byKey(fake.variableList, 'primitive:brand/600').codeSyntax.WEB).toBe(
      'var(--palette-brand-600)',
    );
  });
});

describe('semantic variables', () => {
  it('has Light and Dark modes in one collection', async () => {
    const fake = await run();
    const semantic = byKey(fake.collections, 'semantic');
    expect(semantic.modes.map((mode) => mode.name)).toEqual(['Light', 'Dark']);
  });

  it('aliases the right primitive in both modes', async () => {
    const fake = await run();
    const semantic = byKey(fake.collections, 'semantic');
    const [light, dark] = semantic.modes.map((mode) => mode.modeId) as [string, string];
    for (const [mode, modeId] of [
      ['light', light],
      ['dark', dark],
    ] as const) {
      for (const [role, ref] of Object.entries(designSystem.semantic[mode])) {
        const variable = byKey(fake.variableList, `semantic:${role}`);
        const target = aliasTarget(fake, variable.valuesByMode[modeId]);
        expect(keyOf(target)).toBe(`primitive:${ref.palette}/${ref.step}`);
        const hex = resolveColor(designSystem.palettes, ref);
        expect(target.valuesByMode[byKey(fake.collections, 'primitives').defaultModeId]).toEqual(
          hexToRgb(hex),
        );
      }
    }
  });

  it('groups names with slashes and writes CSS code syntax', async () => {
    const fake = await run();
    const variable = byKey(fake.variableList, 'semantic:onPrimarySubtle');
    expect(variable.name).toBe('primary/on-subtle');
    expect(variable.codeSyntax.WEB).toBe('var(--color-on-primary-subtle)');
    expect(byKey(fake.variableList, 'semantic:background').name).toBe('background');
  });

  it('limits where each role shows up in Figma', async () => {
    const fake = await run();
    expect(byKey(fake.variableList, 'semantic:text').scopes).toEqual(['TEXT_FILL']);
    expect(byKey(fake.variableList, 'semantic:border').scopes).toContain('STROKE_COLOR');
    expect(byKey(fake.variableList, 'semantic:onPrimary').scopes).toContain('TEXT_FILL');
  });
});

describe('layout variables', () => {
  it('holds spacing, radius, control height and border width', async () => {
    const fake = await run();
    const layout = byKey(fake.collections, 'layout');
    const value = (key: string) => byKey(fake.variableList, key).valuesByMode[layout.defaultModeId];
    expect(value('layout:space/md')).toBe(spacingFor(designSystem, 'md'));
    expect(value('layout:radius/md')).toBe(radiusFor(designSystem, 'md'));
    expect(value('layout:button-height')).toBe(designSystem.components.buttonHeight);
    expect(value('layout:input-height')).toBe(designSystem.components.inputHeight);
    expect(value('layout:border-width')).toBe(designSystem.components.borderWidth);
  });

  it('writes CSS code syntax', async () => {
    const fake = await run();
    expect(byKey(fake.variableList, 'layout:space/md').codeSyntax.WEB).toBe('var(--space-md)');
    expect(byKey(fake.variableList, 'layout:radius/md').codeSyntax.WEB).toBe('var(--radius-md)');
    expect(byKey(fake.variableList, 'layout:button-height').codeSyntax.WEB).toBe(
      'var(--component-button-height)',
    );
    expect(byKey(fake.variableList, 'layout:border-width').codeSyntax.WEB).toBe(
      'var(--component-border-width)',
    );
  });
});

describe('every semantic role', () => {
  it('has a variable', async () => {
    const fake = await run();
    const roles = Object.keys(designSystem.semantic.light) as SemanticRole[];
    for (const role of roles) expect(byKey(fake.variableList, `semantic:${role}`)).toBeDefined();
  });
});
