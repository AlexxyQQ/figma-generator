import type { Changes, DesignDocument, DesignSystem, Preset } from '@dsg/core';
import type { SetChange } from '../../../state/changes';

/** What every section of the panel needs to show a control and change it. */
export interface SectionProps {
  document: DesignDocument;
  changes: Changes;
  preset: Preset;
  designSystem: DesignSystem;
  set: SetChange;
}
