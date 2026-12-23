import type { DesignSystem, ThemeMode } from '@dsg/core';
import type { Run } from './report';

export interface ModeTarget {
  collection: VariableCollection;
  modeId: string;
}

export interface Tokens {
  /** "brand/600" */
  primitive: Map<string, Variable>;
  /** Semantic role to variable, for each theme. Both maps share variables unless the plan has one mode. */
  color: Record<ThemeMode, Map<string, Variable>>;
  modes: Record<ThemeMode, ModeTarget>;
  /** True when the plan allowed only one mode, so Light and Dark live in separate collections. */
  singleMode: boolean;
  /** Spacing and radius by role. Components bind to these. */
  space: Map<string, Variable>;
  radius: Map<string, Variable>;
  /** The style's own steps by id. A step whose id is also a role shares that role's variable. */
  spacingSteps: Map<string, Variable>;
  radiusSteps: Map<string, Variable>;
  /** By text style id. */
  type: Map<string, TypeVariables>;
  /** By breakpoint id. */
  grid: Map<string, GridVariables>;
  buttonHeight: Variable;
  inputHeight: Variable;
  borderWidth: Variable;
}

export interface TypeVariables {
  family: Variable;
  weight: Variable;
  size: Variable;
  lineHeight: Variable;
  letterSpacing: Variable;
}

export interface GridVariables {
  columns: Variable;
  gutter: Variable;
  margin: Variable;
  minWidth: Variable;
  /** Missing when the breakpoint has no maximum width. */
  maxWidth?: Variable;
}

interface Styles {
  /** By role, such as "headingMd". Several roles can share one style. */
  text: Map<string, TextStyle>;
  /** By text style id, one for each entry of the type scale. */
  scale: Map<string, TextStyle>;
  /** By breakpoint id. */
  grid: Map<string, GridStyle>;
  /** Keyed by shadow name. "none" has no style. */
  shadow: Map<string, EffectStyle>;
}

export interface DesignContext {
  designSystem: DesignSystem;
  run: Run;
  tokens: Tokens;
  styles: Styles;
}
