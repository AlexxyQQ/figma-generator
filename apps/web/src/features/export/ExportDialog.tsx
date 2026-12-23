import type { DesignSystem } from '@dsg/core';
import { useState } from 'react';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { Notice } from '../../ui/Notice';
import { Select } from '../../ui/Select';
import { CodePanel } from './CodePanel';
import styles from './Export.module.css';
import { FIGMA_TARGET, rememberedTarget, rememberTarget } from './exportChoice';
import { FigmaPanel } from './FigmaPanel';
import { TARGET_DESCRIPTIONS } from './targetInfo';
import { useCodeExporters } from './useCodeExporters';

interface ExportDialogProps {
  designSystem: DesignSystem;
  onClose: () => void;
}

/** A remembered code target waits for the exporters to load, and gives way to Figma if they cannot. */
function shownTarget(status: string, available: string, remembered: string): string {
  if (status === 'loading') return remembered;
  return status === 'ready' ? available : FIGMA_TARGET;
}

export function ExportDialog({ designSystem, onClose }: ExportDialogProps) {
  const { state, retry } = useCodeExporters();
  const [targetId, setTargetId] = useState(rememberedTarget);
  const registry = state.status === 'ready' ? state.code.EXPORT_TARGETS : [];
  const target = registry.find((entry) => entry.id === targetId);

  const choices = [
    { value: FIGMA_TARGET, label: 'Figma' },
    ...registry.map((entry) => ({ value: entry.id as string, label: entry.label })),
  ];
  const shownId = shownTarget(state.status, target ? targetId : FIGMA_TARGET, targetId);

  function choose(id: string) {
    setTargetId(id);
    rememberTarget(id);
  }

  return (
    <Dialog title="Export" onClose={onClose} width="min(960px, calc(100vw - 32px))">
      <div className={styles.picker}>
        <Select
          label="Export to"
          options={
            choices.some((choice) => choice.value === shownId)
              ? choices
              : [...choices, { value: shownId, label: 'Loading…' }]
          }
          value={shownId}
          onChange={choose}
        />
        <p className={styles.help}>{TARGET_DESCRIPTIONS[shownId]}</p>
      </div>
      {shownId === FIGMA_TARGET && <FigmaPanel designSystem={designSystem} />}
      {shownId !== FIGMA_TARGET && state.status === 'loading' && (
        <p className={styles.help} role="status">
          Loading…
        </p>
      )}
      {state.status === 'failed' && (
        <Notice tone="error">
          Code exports could not load. Check your connection and try again.{' '}
          <Button variant="quiet" onClick={retry}>
            Try again
          </Button>
        </Notice>
      )}
      {shownId !== FIGMA_TARGET && target && state.status === 'ready' && (
        <CodePanel key={target.id} target={target} code={state.code} designSystem={designSystem} />
      )}
    </Dialog>
  );
}
