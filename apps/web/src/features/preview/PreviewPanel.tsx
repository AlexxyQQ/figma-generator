import type { DesignSystem, ThemeMode } from '@dsg/core';
import { ComponentsView } from './ComponentsView';
import { ExampleApp } from './ExampleApp';
import { FoundationsView } from './FoundationsView';
import { PreviewFrame } from './Frame';
import styles from './PreviewPanel.module.css';

export type PreviewTab = 'components' | 'foundations' | 'example';
export type ModeChoice = ThemeMode | 'both';

interface PreviewPanelProps {
  designSystem: DesignSystem;
  tab: PreviewTab;
  mode: ModeChoice;
}

export function PreviewPanel({ designSystem, tab, mode }: PreviewPanelProps) {
  const modes: ThemeMode[] = mode === 'both' ? ['light', 'dark'] : [mode];
  return (
    <div className={styles.panel} data-columns={modes.length}>
      {modes.map((current) => (
        <div key={current} className={styles.column}>
          {mode === 'both' && (
            <p className={styles.caption}>{current === 'light' ? 'Light' : 'Dark'}</p>
          )}
          <PreviewFrame designSystem={designSystem} mode={current} className={styles.frame}>
            {tab === 'components' && <ComponentsView designSystem={designSystem} />}
            {tab === 'foundations' && (
              <FoundationsView designSystem={designSystem} mode={current} />
            )}
            {tab === 'example' && <ExampleApp designSystem={designSystem} />}
          </PreviewFrame>
        </div>
      ))}
    </div>
  );
}
