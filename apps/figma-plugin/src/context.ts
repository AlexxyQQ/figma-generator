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
  space: Map<string, Variable>;
  radius: Map<string, Variable>;
  buttonHeight: Variable;
  inputHeight: Variable;
  borderWidth: Variable;
}

interface Styles {
  text: Map<string, TextStyle>;
  /** Keyed by shadow name. "none" has no style. */
  shadow: Map<string, EffectStyle>;
}

export interface DesignContext {
  designSystem: DesignSystem;
  run: Run;
  tokens: Tokens;
  styles: Styles;
}
