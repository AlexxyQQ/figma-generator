import {
  type DesignSystem,
  radiusFor,
  resolveColor,
  type SemanticRole,
  type ThemeMode,
  toKebabCase,
  typeRoles,
} from '@dsg/core';
import { toCssVariables } from '@dsg/exporters';
import { isFontName } from '../preview/googleFonts';

export type SiteVariables = Record<string, string>;

const MAX_RADIUS = 12;

const COLOR_ROLES: Record<string, SemanticRole> = {
  '--ui-bg': 'background',
  '--ui-surface': 'surface',
  '--ui-sunken': 'surfaceSunken',
  '--ui-text': 'text',
  '--ui-muted': 'textMuted',
  '--ui-border': 'border',
  '--ui-border-strong': 'borderStrong',
  '--ui-accent': 'primary',
  '--ui-on-accent': 'onPrimary',
  '--ui-focus': 'focusRing',
  '--ui-danger': 'dangerText',
  '--ui-danger-bg': 'dangerSubtle',
  '--ui-ok': 'successText',
};

/**
 * The font each variable wants, as plain names. The app uses a font only once it has loaded, so
 * these are kept apart from the other values. A mono font that no text style uses is never
 * requested by the preview, so it is left out.
 */
export function siteFontNames(designSystem: DesignSystem): Record<string, string> {
  const { families, styles } = designSystem.typography;
  const monoIsUsed = styles.some(({ value }) => value.fontFamily === families.mono.name);
  const names = {
    '--ui-font': families.body.name,
    ...(monoIsUsed && { '--ui-mono': families.mono.name }),
  };
  return Object.fromEntries(Object.entries(names).filter(([, name]) => isFontName(name)));
}

function fontStacks(designSystem: DesignSystem): SiteVariables {
  // These hold each name as safe text already, so no name from the design is written into CSS here.
  const variables = toCssVariables(designSystem, 'light');
  const roles = typeRoles(designSystem);
  const stackOf = (name: string) => {
    const role = roles.find(([, step]) => step.value.fontFamily === name)?.[0];
    return role ? variables[`--text-${toKebabCase(role)}-font`] : undefined;
  };
  const { body, mono } = designSystem.typography.families;
  return {
    ...fontEntry('--ui-font', stackOf(body.name)),
    ...fontEntry('--ui-mono', stackOf(mono.name)),
  };
}

function fontEntry(name: string, stack: string | undefined): SiteVariables {
  return stack ? { [name]: stack } : {};
}

/**
 * The app's own `--ui-*` variables for a design. Colors are read for one mode, the visitor's.
 * Type size, spacing and density are left out on purpose: a design with 20px body text
 * would break the control panel. Pass a design built with `fixContrast`, or some pairs can be unreadable.
 */
export function siteThemeVariables(designSystem: DesignSystem, mode: ThemeMode): SiteVariables {
  const { palettes, semantic } = designSystem;
  const colors = Object.entries(COLOR_ROLES).map(([name, role]) => [
    name,
    resolveColor(palettes, semantic[mode][role]),
  ]);
  const radius = Math.min(radiusFor(designSystem, 'md'), MAX_RADIUS);
  return {
    ...Object.fromEntries(colors),
    '--ui-radius': `${radius}px`,
    ...fontStacks(designSystem),
  };
}
