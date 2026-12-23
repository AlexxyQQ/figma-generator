import type { DesignSystem } from '@dsg/core';
import { type CssOptions, toCssCommentText } from './css-format';
import { compactMediaQuery, gridStylesheet } from './css-grid';
import { colorVariables, compactVariables, sharedVariables } from './css-variables';

function declarations(variables: Record<string, string>, indent: string): string {
  return Object.entries(variables)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join('\n');
}

/** What each group of names is for, written above the first variable with that prefix. */
const GROUP_NOTES: readonly (readonly [prefix: string, note: string])[] = [
  ['--palette-', 'Every shade. Prefer the --color-* names above, which also change in dark mode.'],
  ['--space-', 'Spacing. These names are the same in every style.'],
  ['--radius-', 'Corners. These names are the same in every style.'],
  ['--shadow-', 'Shadows'],
  ['--text-', 'Text roles. These names are the same in every style.'],
  ['--type-', "Every text style of this style's own scale"],
  ['--component-', 'Component sizes'],
  ['--spacing-', "Every spacing step of this style's own scale"],
  ['--rounded-', "Every corner step of this style's own scale"],
  ['--border-width-', 'Border widths'],
  ['--font-', 'Font families'],
  ['--duration-', 'Motion'],
  ['--grid-', 'Grid, per breakpoint'],
];

function annotated(variables: Record<string, string>): string {
  const names = Object.keys(variables);
  const notes = new Map(
    GROUP_NOTES.map(([prefix, note]) => [names.find((name) => name.startsWith(prefix)), note]),
  );
  return Object.entries(variables)
    .map(([name, value]) => {
      const note = notes.get(name);
      return `${note ? `\n  /* ${note} */\n` : ''}  ${name}: ${value};`;
    })
    .join('\n');
}

function compactBlock(designSystem: DesignSystem, unit: 'rem' | 'px'): string | undefined {
  const query = compactMediaQuery(designSystem);
  const variables = compactVariables(designSystem, unit);
  if (!query || Object.keys(variables).length === 0) return undefined;
  return `@media ${query} {\n  :root {\n${declarations(variables, '    ')}\n  }\n}`;
}

/**
 * A complete stylesheet. Light is the default. Dark applies when the system asks for it, unless
 * `data-theme='light'` is set, and always when `data-theme='dark'` is set. On phones, text roles
 * use the compact sizes of the style.
 */
export function toCss(designSystem: DesignSystem, { fontUnit = 'rem' }: CssOptions = {}): string {
  const darkColors = colorVariables(designSystem, 'dark');
  const dark = declarations(darkColors, '  ');
  const darkInMedia = declarations(darkColors, '    ');
  const shared = annotated(sharedVariables(designSystem, fontUnit));
  const light = declarations(colorVariables(designSystem, 'light'), '  ');
  return `${[
    `/* ${toCssCommentText(designSystem.meta.name)} design system */`,
    `:root {\n  color-scheme: light;\n${light}\n${shared}\n}`,
    `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme='light']) {\n    color-scheme: dark;\n${darkInMedia}\n  }\n}`,
    `:root[data-theme='dark'] {\n  color-scheme: dark;\n${dark}\n}`,
    compactBlock(designSystem, fontUnit),
    gridStylesheet(designSystem),
  ]
    .filter(Boolean)
    .join('\n\n')}\n`;
}
