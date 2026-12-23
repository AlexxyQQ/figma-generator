import type { DesignSystem, ThemeMode } from '@dsg/core';
import { toCssVariables } from '@dsg/exporters';
import { componentVariables } from '@dsg/ui';
import type { CSSProperties } from 'react';

/** Everything the preview needs as inline custom properties, the same ones the exports write. */
export function previewVariables(designSystem: DesignSystem, mode: ThemeMode): CSSProperties {
  return { ...toCssVariables(designSystem, mode), ...componentVariables(designSystem) };
}
