import { ArrowLeft, Download, Redo2, Share2, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../ui/Button';
import { Segmented } from '../../ui/Segmented';
import type { SiteThemeChoice } from '../site-theme/siteThemeChoice';
import styles from './TopBar.module.css';

const SITE_THEMES = [
  { value: 'match', label: 'Match my design' },
  { value: 'neutral', label: 'Neutral' },
] as const;

interface TopBarProps {
  name: string;
  canUndo: boolean;
  canRedo: boolean;
  siteTheme: SiteThemeChoice;
  onSiteTheme: (choice: SiteThemeChoice) => void;
  onBack: () => void;
  onRename: (name: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onShare: () => void;
  onExport: () => void;
}

export function TopBar(props: TopBarProps) {
  const { name, canUndo, canRedo, siteTheme, onSiteTheme } = props;
  const { onBack, onRename, onUndo, onRedo, onShare, onExport } = props;
  const [draft, setDraft] = useState(name);
  useEffect(() => setDraft(name), [name]);

  return (
    <header className={styles.bar}>
      <Button variant="quiet" icon={<ArrowLeft size={16} aria-hidden="true" />} onClick={onBack}>
        <span className={styles.text}>Gallery</span>
      </Button>
      <input
        className={styles.name}
        aria-label="Design name"
        value={draft}
        maxLength={100}
        onChange={(event) => {
          setDraft(event.target.value);
          if (event.target.value.trim()) onRename(event.target.value);
        }}
        onBlur={() => setDraft(name)}
      />
      <div className={styles.theme}>
        <Segmented
          legend="Editor look"
          hideLegend
          options={SITE_THEMES}
          value={siteTheme}
          onChange={onSiteTheme}
        />
      </div>
      <div className={styles.actions}>
        <Button variant="quiet" aria-label="Undo" disabled={!canUndo} onClick={onUndo}>
          <Undo2 size={16} aria-hidden="true" />
        </Button>
        <Button variant="quiet" aria-label="Redo" disabled={!canRedo} onClick={onRedo}>
          <Redo2 size={16} aria-hidden="true" />
        </Button>
        <Button icon={<Share2 size={16} aria-hidden="true" />} onClick={onShare}>
          <span className={styles.text}>Share</span>
        </Button>
        <Button variant="solid" icon={<Download size={16} aria-hidden="true" />} onClick={onExport}>
          <span className={styles.text}>Export</span>
        </Button>
      </div>
    </header>
  );
}
