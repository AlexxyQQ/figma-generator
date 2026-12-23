import type { DesignDocument } from '@dsg/core';
import { useEffect, useMemo, useState } from 'react';
import { withFixedContrast } from '../../state/changes';
import type { SessionApi } from '../../state/useSession';
import { Button } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { Segmented } from '../../ui/Segmented';
import { panelId, Tabs, tabId } from '../../ui/Tabs';
import { ExportDialog } from '../export/ExportDialog';
import { ShareDialog } from '../export/ShareDialog';
import { useGoogleFonts } from '../preview/googleFonts';
import { type ModeChoice, PreviewPanel, type PreviewTab } from '../preview/PreviewPanel';
import { useSiteTheme } from '../site-theme/useSiteTheme';
import { ContrastBar } from './ContrastBar';
import { ControlsPanel } from './ControlsPanel';
import styles from './Editor.module.css';
import { TopBar } from './TopBar';
import { useDesign } from './useDesign';
import { useUndoShortcuts } from './useUndoShortcuts';

const TABS = [
  { id: 'components', label: 'Components' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'example', label: 'Example app' },
] as const;
const MODES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'both', label: 'Side by side' },
] as const;
const PANES = [
  { value: 'controls', label: 'Controls' },
  { value: 'preview', label: 'Preview' },
] as const;

type Dialog = 'share' | 'export' | null;

export function Editor({ session, document }: { session: SessionApi; document: DesignDocument }) {
  const { canUndo, canRedo, edit, undo, redo, close } = session;
  const [tab, setTab] = useState<PreviewTab>('components');
  const [mode, setMode] = useState<ModeChoice>('light');
  const [pane, setPane] = useState<'controls' | 'preview'>('preview');
  const [dialog, setDialog] = useState<Dialog>(null);
  const design = useDesign(document);
  useGoogleFonts(useMemo(() => (design ? [design.designSystem] : []), [design]));
  const siteTheme = useSiteTheme(design, document);
  useUndoShortcuts(undo, redo);
  useEffect(() => {
    window.document.title = `${document.name} · Design system generator`;
    return () => {
      window.document.title = 'Design system generator';
    };
  }, [document]);

  if (!design) {
    return (
      <div className={styles.fallback}>
        <Notice tone="error">This design can't be built. Go back and choose a style.</Notice>
        <Button onClick={close}>Back to gallery</Button>
      </div>
    );
  }
  const { preset, designSystem, problems } = design;

  return (
    <div className={styles.editor}>
      <TopBar
        name={document.name}
        canUndo={canUndo}
        canRedo={canRedo}
        siteTheme={siteTheme.choice}
        onSiteTheme={siteTheme.choose}
        onBack={close}
        onRename={(name) => edit((doc) => ({ ...doc, name }), 'name')}
        onUndo={undo}
        onRedo={redo}
        onShare={() => setDialog('share')}
        onExport={() => setDialog('export')}
      />
      <div className={styles.paneSwitch}>
        <Segmented legend="Show" hideLegend options={PANES} value={pane} onChange={setPane} />
      </div>
      <div className={styles.body} data-pane={pane}>
        <aside className={styles.controls} aria-label="Customize">
          <ControlsPanel
            document={document}
            preset={preset}
            designSystem={designSystem}
            onEdit={edit}
          />
        </aside>
        <main className={styles.main}>
          <div className={styles.toolbar}>
            <Tabs label="Preview" idPrefix="preview" tabs={TABS} value={tab} onChange={setTab} />
            <div className={styles.modes}>
              <Segmented
                legend="Color mode"
                hideLegend
                options={MODES}
                value={mode}
                onChange={setMode}
              />
            </div>
          </div>
          <div
            role="tabpanel"
            id={panelId('preview')}
            aria-labelledby={tabId('preview', tab)}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable panel must be reachable by keyboard
            tabIndex={0}
            className={styles.scroll}
          >
            <PreviewPanel designSystem={designSystem} tab={tab} mode={mode} />
          </div>
        </main>
      </div>
      <ContrastBar
        problems={problems}
        fixApplied={Boolean(document.changes.fixContrast)}
        onFix={() => edit((doc) => withFixedContrast(doc, true))}
      />
      {dialog === 'share' && <ShareDialog document={document} onClose={() => setDialog(null)} />}
      {dialog === 'export' && (
        <ExportDialog designSystem={designSystem} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
