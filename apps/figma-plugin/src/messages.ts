import type { DesignSystem } from '@dsg/core';
import type { RunReport } from './report';

export type ToPlugin = { type: 'create'; designSystem: DesignSystem } | { type: 'close' };

export type ToUi =
  | { type: 'progress'; message: string }
  | { type: 'done'; report: RunReport }
  | { type: 'failed'; message: string };
