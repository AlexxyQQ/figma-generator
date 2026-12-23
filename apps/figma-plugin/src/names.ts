import type { SemanticRole } from '@dsg/core';
import { toKebabCase } from '@dsg/core/kebab-case';

export const primitiveName = (palette: string, step: string) => `${palette}/${step}`;
export const primitiveSyntax = (palette: string, step: string) =>
  `var(--palette-${toKebabCase(palette)}-${toKebabCase(step)})`;

/** Figma groups semantic colors by slashes. Every role must be listed, so a new role fails to compile. */
export const SEMANTIC_NAMES: Record<SemanticRole, string> = {
  background: 'background',
  surface: 'surface/default',
  surfaceRaised: 'surface/raised',
  surfaceSunken: 'surface/sunken',
  text: 'text/default',
  textMuted: 'text/muted',
  border: 'border/default',
  borderStrong: 'border/strong',
  focusRing: 'focus/ring',
  primary: 'primary/default',
  primaryHover: 'primary/hover',
  onPrimary: 'primary/on',
  primaryText: 'primary/text',
  primarySubtle: 'primary/subtle',
  onPrimarySubtle: 'primary/on-subtle',
  secondary: 'secondary/default',
  onSecondary: 'secondary/on',
  secondarySubtle: 'secondary/subtle',
  onSecondarySubtle: 'secondary/on-subtle',
  danger: 'danger/default',
  dangerHover: 'danger/hover',
  onDanger: 'danger/on',
  dangerText: 'danger/text',
  dangerSubtle: 'danger/subtle',
  onDangerSubtle: 'danger/on-subtle',
  warning: 'warning/default',
  onWarning: 'warning/on',
  warningSubtle: 'warning/subtle',
  onWarningSubtle: 'warning/on-subtle',
  success: 'success/default',
  onSuccess: 'success/on',
  successSubtle: 'success/subtle',
  onSuccessSubtle: 'success/on-subtle',
  info: 'info/default',
  onInfo: 'info/on',
  infoSubtle: 'info/subtle',
  onInfoSubtle: 'info/on-subtle',
};
export const semanticSyntax = (role: string) => `var(--color-${toKebabCase(role)})`;

export const spaceName = (name: string) => `space/${name}`;
export const spaceSyntax = (name: string) => `var(--space-${toKebabCase(name)})`;
export const radiusName = (name: string) => `radius/${name}`;
export const radiusSyntax = (name: string) => `var(--radius-${toKebabCase(name)})`;
export const BUTTON_HEIGHT = {
  name: 'size/button-height',
  syntax: 'var(--component-button-height)',
};
export const INPUT_HEIGHT = {
  name: 'size/input-height',
  syntax: 'var(--component-input-height)',
};
export const BORDER_WIDTH = { name: 'border/width', syntax: 'var(--component-border-width)' };

/** Figma groups text styles by slashes, so these names become folders in the styles panel. */
export const TEXT_STYLE_LABELS: Record<string, string> = {
  display: 'Display',
  headingLg: 'Heading/Large',
  headingMd: 'Heading/Medium',
  headingSm: 'Heading/Small',
  bodyLg: 'Body/Large',
  bodyMd: 'Body/Medium',
  bodySm: 'Body/Small',
  label: 'Label',
  caption: 'Caption',
};
