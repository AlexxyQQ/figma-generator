import { describe, expect, it } from 'vitest';
import { everyDesign } from '../../testing';
import { tailwindTheme } from './theme';

describe.each(everyDesign())('Tailwind theme for $label', ({ designSystem }) => {
  const css = tailwindTheme(designSystem, 'rem');
  const theme = css.slice(css.indexOf('@theme {'), css.indexOf('\n}\n', css.indexOf('@theme {')));

  it('defines the Tailwind namespaces in @theme', () => {
    const [step] = Object.keys(designSystem.palettes.brand);
    const [easing] = designSystem.motion.easings.steps;
    for (const name of [
      '--font-heading',
      '--color-primary',
      `--color-brand-${step}`,
      '--text-heading-lg',
      '--text-heading-lg--line-height',
      '--spacing-md',
      '--radius-md',
      `--ease-${easing?.id}`,
    ]) {
      expect(theme, name).toContain(`${name}:`);
    }
  });

  it('writes the shadows that have layers and skips empty ones', () => {
    for (const [name, layers] of Object.entries(designSystem.shadows)) {
      expect(theme.includes(`--shadow-${name}:`), name).toBe(layers.length > 0);
    }
  });

  it('declares each variable once in the theme', () => {
    const names = [...theme.matchAll(/^\s+(--[\w-]+):/gm)].map((match) => match[1]);
    expect(new Set(names).size).toBe(names.length);
  });

  it('puts only breakpoints above zero in the theme', () => {
    const widths = [...theme.matchAll(/--breakpoint-[\w-]+: (\d+)px/g)].map((match) =>
      Number(match[1]),
    );
    expect(widths.length).toBe(
      designSystem.layout.breakpoints.filter((b) => b.minWidth > 0).length,
    );
    expect(widths.every((width) => width > 0)).toBe(true);
  });

  it('swaps only colors in dark mode', () => {
    const dark = css.slice(
      css.indexOf('@media (prefers-color-scheme: dark)'),
      css.indexOf("[data-theme='dark']"),
    );
    const names = [...dark.matchAll(/^\s+(--[\w-]+):/gm)].map((match) => match[1] ?? '');
    expect(names.length).toBe(Object.keys(designSystem.semantic.dark).length);
    expect(names.every((name) => name.startsWith('--color-'))).toBe(true);
  });

  it('keeps durations out of the theme, where Tailwind would drop them', () => {
    expect(theme).not.toContain('--duration-');
    const [duration] = designSystem.motion.durations.steps;
    expect(css).toContain(`--duration-${duration?.id}: ${duration?.value}ms;`);
  });
});
