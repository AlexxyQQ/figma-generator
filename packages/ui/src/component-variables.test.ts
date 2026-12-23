import { type DesignSystem, DOCUMENT_VERSION, generate } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { describe, expect, it } from 'vitest';
import badgeCss from './Badge/Badge.css?raw';
import buttonCss from './Button/Button.css?raw';
import cardCss from './Card/Card.css?raw';
import checkboxCss from './Checkbox/Checkbox.css?raw';
import { componentVariables } from './component-variables';
import inputCss from './Input/Input.css?raw';

function build(index: number): DesignSystem {
  const preset = PRESETS[index];
  if (!preset) throw new Error('Missing preset');
  return generate(preset, {
    schemaVersion: DOCUMENT_VERSION,
    name: 'Test',
    presetId: preset.id,
    variantId: 'default',
    presetVersion: 1,
    changes: {},
  });
}

const stylesheets = [buttonCss, inputCss, checkboxCss, cardCss, badgeCss].join('\n');

describe('componentVariables', () => {
  it.each(PRESETS.map((preset, index) => [preset.name, index] as const))(
    'has every variable the component CSS reads (%s)',
    (_name, index) => {
      const variables = componentVariables(build(index));
      const read = new Set(
        [
          ...stylesheets.matchAll(/var\((--(?:button|input|checkbox|card|badge)-[a-z0-9-]+)\)/g),
        ].map((match) => match[1]),
      );
      const missing = [...read].filter((name) => name && !(name in variables));
      expect(missing).toEqual([]);
    },
  );

  it('uses stable kebab-case names and never an empty value', () => {
    for (const [name, value] of Object.entries(componentVariables(build(0)))) {
      expect(name).toMatch(/^--[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(value).not.toBe('');
    }
  });

  it('reads colors from the looks of the design system', () => {
    const designSystem = build(0);
    designSystem.looks.button.primary.hover = { fill: 'danger', text: 'onDanger' };
    const variables = componentVariables(designSystem);
    expect(variables['--button-primary-hover-fill']).toBe('var(--color-danger)');
    expect(variables['--button-primary-hover-text']).toBe('var(--color-on-danger)');
  });

  it('turns a missing fill or border into transparent', () => {
    const variables = componentVariables(build(0));
    expect(variables['--button-outline-fill']).toBe('transparent');
    expect(variables['--button-primary-border']).toBe('transparent');
  });

  it('keeps the checkbox mark color and both checkbox values', () => {
    const variables = componentVariables(build(0));
    expect(variables['--checkbox-on-text']).toMatch(/^var\(--color-/);
    expect(variables['--checkbox-off-disabled-fill']).toMatch(/^var\(--color-/);
  });

  it('draws the input border on every side only when the style is outlined', () => {
    const outlined = build(0);
    outlined.components.inputStyle = 'outlined';
    outlined.components.borderWidth = 2;
    expect(componentVariables(outlined)['--input-border-width']).toBe('2px');

    const underlined = structuredClone(outlined);
    underlined.components.inputStyle = 'underlined';
    const variables = componentVariables(underlined);
    expect(variables['--input-border-width']).toBe('0 0 2px');
    expect(variables['--input-radius']).toBe('0');
  });

  it('has no card border when the style turns it off', () => {
    const designSystem = build(0);
    designSystem.components.cardBorder = false;
    expect(componentVariables(designSystem)['--card-border-width']).toBe('0px');
  });
});
