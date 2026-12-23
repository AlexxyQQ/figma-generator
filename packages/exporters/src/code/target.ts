import type { DesignSystem } from '@dsg/core';

export interface ExportFile {
  /** Relative to the export's own folder, with forward slashes. */
  path: string;
  content: string;
}

export interface ExportTarget<Options> {
  id: 'html' | 'react' | 'flutter' | 'css' | 'tailwind' | 'tokens';
  label: string;
  defaultOptions: Options;
  build(designSystem: DesignSystem, options: Options): ExportFile[];
}
