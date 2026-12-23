import type { DesignSystem } from '@dsg/core';
import { componentVariables } from '@dsg/ui/component-variables';
import badgeCss from '@dsg/ui/src/Badge/Badge.css?raw';
import badgeSource from '@dsg/ui/src/Badge/Badge.tsx?raw';
import buttonCss from '@dsg/ui/src/Button/Button.css?raw';
import buttonSource from '@dsg/ui/src/Button/Button.tsx?raw';
import cardCss from '@dsg/ui/src/Card/Card.css?raw';
import cardSource from '@dsg/ui/src/Card/Card.tsx?raw';
import checkboxCss from '@dsg/ui/src/Checkbox/Checkbox.css?raw';
import checkboxSource from '@dsg/ui/src/Checkbox/Checkbox.tsx?raw';
import inputCss from '@dsg/ui/src/Input/Input.css?raw';
import inputSource from '@dsg/ui/src/Input/Input.tsx?raw';
import uiIndexSource from '@dsg/ui/src/index.ts?raw';
import type { FontUnit } from '../css-format';
import { toCss } from '../css-stylesheet';

/**
 * The web components of `@dsg/ui`, read as text. The HTML and React exports ship exactly what the
 * preview runs, so there is one place to fix a component.
 */

/** `components` ships the component styles too. `tokens` ships variables only. */
export type Include = 'components' | 'tokens';

export interface UiComponent {
  name: string;
  /** The React component. */
  source: string;
  css: string;
}

export const UI_COMPONENTS: readonly UiComponent[] = [
  { name: 'Badge', source: badgeSource, css: badgeCss },
  { name: 'Button', source: buttonSource, css: buttonCss },
  { name: 'Card', source: cardSource, css: cardCss },
  { name: 'Checkbox', source: checkboxSource, css: checkboxCss },
  { name: 'Input', source: inputSource, css: inputCss },
];

/** The export lines of the package entry that point at a component folder. */
export function uiExports(folder: string): string {
  return uiIndexSource
    .split('\n')
    .filter((line) => line.startsWith('export') && !line.includes('component-variables'))
    .map((line) => line.replace(/from '\.\//, `from '${folder}`))
    .join('\n');
}

/** All component styles in one file, in the order of `UI_COMPONENTS`. */
export function componentsCss(): string {
  return `${UI_COMPONENTS.map(({ name, css }) => `/* ${name} */\n${css.trimEnd()}`).join('\n\n')}\n`;
}

function declarations(variables: Record<string, string>): string {
  return Object.entries(variables)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
}

/**
 * The design system's stylesheet. With components, it also holds the variables they read. Those
 * point at the base tokens, so they follow light and dark mode without extra rules.
 */
export function tokensCss(
  designSystem: DesignSystem,
  { fontUnit, include }: { fontUnit: FontUnit; include: Include },
): string {
  const base = toCss(designSystem, { fontUnit });
  if (include === 'tokens') return base;
  return `${base}\n/* Variables read by the components */\n:root {\n${declarations(componentVariables(designSystem))}\n}\n`;
}
