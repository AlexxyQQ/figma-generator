import type { DesignSystem } from '@dsg/core';
import { cssTarget } from './css';
import { flutterTarget } from './flutter';
import { htmlTarget } from './html';
import { reactTarget } from './react';
import { tailwindTarget } from './tailwind';
import type { ExportFile, ExportTarget } from './target';
import { tokensTarget } from './tokens';

/** A target whose options are known only by name, so targets with different options share a list. */
export interface RegisteredTarget {
  id: ExportTarget<object>['id'];
  label: string;
  defaultOptions: object;
  /** Missing options use `defaultOptions`. */
  build(designSystem: DesignSystem, options?: object): ExportFile[];
}

function register<Options extends object>(target: ExportTarget<Options>): RegisteredTarget {
  return {
    id: target.id,
    label: target.label,
    defaultOptions: target.defaultOptions,
    // The caller got the option names from `defaultOptions`, so merging keeps the shape of Options.
    build: (designSystem, options = {}) =>
      target.build(designSystem, { ...target.defaultOptions, ...options } as Options),
  };
}

/** Every export the app offers, in the order shown. A new target is one more line. */
export const EXPORT_TARGETS: readonly RegisteredTarget[] = [
  register(htmlTarget),
  register(reactTarget),
  register(flutterTarget),
  register(cssTarget),
  register(tailwindTarget),
  register(tokensTarget),
];

export function findExportTarget(id: string): RegisteredTarget | undefined {
  return EXPORT_TARGETS.find((target) => target.id === id);
}
