import type { DesignSystem, ThemeMode } from '@dsg/core';
import { useState } from 'react';
import { Checkbox } from '../../ui/Checkbox';
import { Segmented } from '../../ui/Segmented';
import { ComponentsView } from './ComponentsView';
import { CopyProvider } from './Copyable';
import { ExampleApp } from './ExampleApp';
import { FoundationsView } from './FoundationsView';
import { PreviewFrame } from './Frame';
import styles from './PreviewPanel.module.css';
import type { CopyFormat } from './tokenNames';

export type PreviewTab = 'components' | 'foundations' | 'example';
export type ModeChoice = ThemeMode | 'both';

interface PreviewPanelProps {
  designSystem: DesignSystem;
  tab: PreviewTab;
  mode: ModeChoice;
}

const FORMATS = [
  { value: 'css', label: 'CSS' },
  { value: 'dart', label: 'Dart' },
  { value: 'hex', label: 'Hex' },
] as const;

export function PreviewPanel({ designSystem, tab, mode }: PreviewPanelProps) {
  const modes: ThemeMode[] = mode === 'both' ? ['light', 'dark'] : [mode];
  const [showGrid, setShowGrid] = useState(false);
  const [format, setFormat] = useState<CopyFormat>('css');
  const [message, setMessage] = useState('');
  const copying = tab === 'foundations';
  return (
    <CopyProvider format={format} onResult={setMessage}>
      <div className={styles.toolbar}>
        <Checkbox label="Show grid" checked={showGrid} onChange={setShowGrid} />
        {copying && (
          <Segmented
            legend="Copy as"
            options={FORMATS}
            value={format}
            onChange={(next) => {
              setFormat(next);
              setMessage('');
            }}
          />
        )}
        <p role="status" className={styles.status}>
          {copying ? message : ''}
        </p>
      </div>
      <div className={styles.panel} data-columns={modes.length}>
        {modes.map((current) => (
          <div key={current} className={styles.column}>
            {mode === 'both' && (
              <p className={styles.caption}>{current === 'light' ? 'Light' : 'Dark'}</p>
            )}
            <PreviewFrame
              designSystem={designSystem}
              mode={current}
              className={styles.frame}
              showGrid={showGrid}
            >
              {tab === 'components' && <ComponentsView designSystem={designSystem} />}
              {tab === 'foundations' && (
                <FoundationsView designSystem={designSystem} mode={current} />
              )}
              {tab === 'example' && <ExampleApp designSystem={designSystem} />}
            </PreviewFrame>
          </div>
        ))}
      </div>
    </CopyProvider>
  );
}
