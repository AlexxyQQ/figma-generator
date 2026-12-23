import type { DesignSystem } from '@dsg/core';
import { toCss, toFigmaPayload } from '@dsg/exporters';
import { Clipboard, Download } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { CopyStatusMessage } from './CopyStatusMessage';
import styles from './Export.module.css';
import { downloadText, fileSlug, useClipboard } from './useClipboard';

const PLUGIN_GUIDE = 'https://github.com/AlexxyQQ/figma-generator#use-it-in-figma';

interface ExportDialogProps {
  designSystem: DesignSystem;
  onClose: () => void;
}

export function ExportDialog({ designSystem, onClose }: ExportDialogProps) {
  const figmaText = useMemo(() => toFigmaPayload(designSystem), [designSystem]);
  const cssText = useMemo(() => toCss(designSystem), [designSystem]);
  const figma = useClipboard();
  const css = useClipboard();
  const slug = fileSlug(designSystem.meta.name);

  return (
    <Dialog title="Export" onClose={onClose}>
      <section className={styles.section} aria-labelledby="export-figma">
        <h3 id="export-figma" className={styles.heading}>
          Figma
        </h3>
        <ol className={styles.steps}>
          <li>Copy the design or download the file here.</li>
          <li>
            Open the plugin in Figma. It isn't in the Figma Community yet, so{' '}
            <a href={PLUGIN_GUIDE} target="_blank" rel="noreferrer">
              add it by hand first
            </a>
            .
          </li>
          <li>Paste the text or choose the file in the plugin to build the design system.</li>
        </ol>
        <div className={styles.actions}>
          <Button
            variant="solid"
            icon={<Clipboard size={14} aria-hidden="true" />}
            onClick={() => figma.copy(figmaText)}
          >
            Copy for Figma
          </Button>
          <Button
            icon={<Download size={14} aria-hidden="true" />}
            onClick={() => downloadText(`${slug}.figma.json`, figmaText, 'application/json')}
          >
            Download file
          </Button>
        </div>
        <CopyStatusMessage status={figma.status} text={figmaText} />
      </section>
      <section className={styles.section} aria-labelledby="export-css">
        <h3 id="export-css" className={styles.heading}>
          CSS
        </h3>
        <p className={styles.help}>Custom properties for light and dark mode.</p>
        <div className={styles.actions}>
          <Button
            icon={<Clipboard size={14} aria-hidden="true" />}
            onClick={() => css.copy(cssText)}
          >
            Copy CSS
          </Button>
          <Button
            icon={<Download size={14} aria-hidden="true" />}
            onClick={() => downloadText(`${slug}.css`, cssText, 'text/css')}
          >
            Download CSS
          </Button>
        </div>
        <CopyStatusMessage status={css.status} text={cssText} />
      </section>
    </Dialog>
  );
}
