import { describe, expect, it } from 'vitest';
import { everyDesign } from '../../testing';
import { dtcgDocument } from './dtcg';

type Node = { [key: string]: unknown };
const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Every alias in the document, as the text between braces. */
function aliases(node: unknown, found: string[] = []): string[] {
  if (typeof node === 'string' && /^\{.+\}$/.test(node)) found.push(node.slice(1, -1));
  if (Array.isArray(node)) for (const item of node) aliases(item, found);
  if (isNode(node)) for (const value of Object.values(node)) aliases(value, found);
  return found;
}

function find(root: Node, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((node, part) => (isNode(node) ? node[part] : undefined), root);
}

describe.each(everyDesign())('design tokens for $label', ({ designSystem }) => {
  const light = dtcgDocument(designSystem, 'light');
  const dark = dtcgDocument(designSystem, 'dark');

  it('points every alias at a token in the same file', () => {
    for (const document of [light, dark]) {
      const found = aliases(document);
      expect(found.length).toBeGreaterThan(50);
      for (const path of found) expect(isNode(find(document, path)), path).toBe(true);
    }
  });

  it('points semantic colors at the palette and has the same palette in both modes', () => {
    expect(find(light, 'color.primary')).toEqual({
      $value: expect.stringMatching(/^\{palette\.[a-z]+\.[^.}]+\}$/),
    });
    expect(light.palette).toEqual(dark.palette);
    expect(light.color).not.toEqual(dark.color);
  });

  it('differs between the modes only in the semantic colors', () => {
    const { color: _lightColor, $description: _a, ...restLight } = light;
    const { color: _darkColor, $description: _b, ...restDark } = dark;
    expect(restLight).toEqual(restDark);
  });

  it('writes colors as srgb objects with a hex fallback', () => {
    const [step = ''] = Object.keys(designSystem.palettes.brand);
    const primary = find(light, `palette.brand.${step}`) as { $value: Node };
    expect(primary.$value).toMatchObject({
      colorSpace: 'srgb',
      hex: designSystem.palettes.brand[step],
    });
    expect(primary.$value.components).toHaveLength(3);
  });

  it('writes line height as a multiplier and sizes as dimensions', () => {
    const { value } = designSystem.typography.styles[0] ?? { value: undefined };
    const style = find(light, `type.${designSystem.typography.styles[0]?.id}`) as { $value: Node };
    expect(style.$value.lineHeight).toBeCloseTo(
      (value?.lineHeight ?? 0) / (value?.fontSize ?? 1),
      3,
    );
    expect(style.$value.fontSize).toEqual({ value: value?.fontSize, unit: 'px' });
  });

  it('keeps cubic-bezier x values inside 0 to 1', () => {
    const easing = light.easing as Node;
    for (const [name, token] of Object.entries(easing)) {
      if (name.startsWith('$')) continue;
      const [x1, , x2] = (token as { $value: number[] }).$value;
      expect([x1, x2].every((x) => x !== undefined && x >= 0 && x <= 1)).toBe(true);
    }
  });

  it('uses only names the format allows', () => {
    const bad: string[] = [];
    const visit = (node: Node): void => {
      for (const [name, child] of Object.entries(node)) {
        if (name.startsWith('$')) continue;
        if (/[{}.]/.test(name)) bad.push(name);
        if (isNode(child) && !('$value' in child)) visit(child);
      }
    };
    visit(light);
    expect(bad).toEqual([]);
  });
});

describe('names that the format does not allow', () => {
  it('are changed, and the aliases to them change the same way', () => {
    const [{ designSystem }] = everyDesign() as [ReturnType<typeof everyDesign>[number]];
    const [first, ...rest] = designSystem.spacing.steps;
    const steps = [{ ...(first as NonNullable<typeof first>), id: '$a.{b}' }, ...rest];
    const roles = { ...designSystem.spacing.roles, md: '$a.{b}' };
    const document = dtcgDocument(
      { ...designSystem, spacing: { ...designSystem.spacing, steps, roles } },
      'light',
    );
    expect(Object.keys(document.spacing as Node)).toContain('a--b-');
    expect(aliases(document)).toContain('spacing.a--b-');
  });
});
