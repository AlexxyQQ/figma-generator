import type { DesignSystem } from '@dsg/core';
import { toFigmaPayload } from '@dsg/exporters';
import { Clipboard, Download } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '../../ui/Button';
import { CopyStatusMessage } from './CopyStatusMessage';
import styles from './Export.module.css';
import { downloadText, fileSlug, useClipboard } from './useClipboard';

const PLUGIN_GUIDE = 'https://github.com/AlexxyQQ/figma-generator#use-it-in-figma';

export function FigmaPanel({ designSystem }: { designSystem: DesignSystem }) {
  const text = useMemo(() => toFigmaPayload(designSystem), [designSystem]);
  const { status, copy } = useClipboard();
  const slug = fileSlug(designSystem.meta.name);

  return (
    <div className={styles.panel}>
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
          onClick={() => copy(text)}
        >
          Copy for Figma
        </Button>
        <Button
          icon={<Download size={14} aria-hidden="true" />}
          onClick={() => downloadText(`${slug}.figma.json`, text, 'application/json')}
        >
          Download file
        </Button>
      </div>
      <CopyStatusMessage status={status} text={text} />
    </div>
  );
}
