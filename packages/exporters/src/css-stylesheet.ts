import type { DesignSystem } from '@dsg/core';
import { colorVariables, sharedVariables } from './css-variables';

function declarations(variables: Record<string, string>, indent: string): string {
  return Object.entries(variables)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join('\n');
}

/** The name goes into a comment, so it must not be able to end it or start a new line. */
function toCommentText(name: string): string {
  return name
    .replace(/[*/\p{Cc}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A complete stylesheet. Light is the default. Dark applies when the system asks for it, unless
 * `data-theme='light'` is set, and always when `data-theme='dark'` is set.
 */
export function toCss(designSystem: DesignSystem): string {
  const darkColors = colorVariables(designSystem, 'dark');
  const dark = declarations(darkColors, '  ');
  const darkInMedia = declarations(darkColors, '    ');
  return `${[
    `/* ${toCommentText(designSystem.meta.name)} design system */`,
    `:root {\n  color-scheme: light;\n${declarations(colorVariables(designSystem, 'light'), '  ')}\n${declarations(sharedVariables(designSystem), '  ')}\n}`,
    `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme='light']) {\n    color-scheme: dark;\n${darkInMedia}\n  }\n}`,
    `:root[data-theme='dark'] {\n  color-scheme: dark;\n${dark}\n}`,
  ].join('\n\n')}\n`;
}
