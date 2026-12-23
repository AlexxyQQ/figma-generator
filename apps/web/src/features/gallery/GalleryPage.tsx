import type { DesignDocument, Preset, PresetVariant } from '@dsg/core';
import { findPreset } from '@dsg/presets';
import { useState } from 'react';
import icon from '../../assets/icon.svg';
import { loadLastDesign } from '../../state/storage';
import { Button } from '../../ui/Button';
import { type LinkProblem, LinkProblemNotice } from '../../ui/LinkProblemNotice';
import { Gallery } from './Gallery';
import styles from './GalleryPage.module.css';

interface GalleryPageProps {
  linkProblem: LinkProblem | null;
  onDismissProblem: () => void;
  onChoose: (preset: Preset, variant: PresetVariant) => void;
  onContinue: (document: DesignDocument) => void;
}

export function GalleryPage({
  linkProblem,
  onDismissProblem,
  onChoose,
  onContinue,
}: GalleryPageProps) {
  const [lastDesign] = useState(loadLastDesign);

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <span className={styles.brand}>
          <img src={icon} alt="" width={24} height={24} />
          Design System Generator
        </span>
      </header>
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.headline}>Start with a style</h1>
          <p className={styles.lead}>
            Pick one, change it until it fits, then build it in Figma. Your designs are saved only
            in this browser. Preview fonts load from Google Fonts.
          </p>
        </div>
        {linkProblem && <LinkProblemNotice problem={linkProblem} onDismiss={onDismissProblem} />}
        {lastDesign && (
          <div className={styles.resume}>
            <span>
              Last design: <strong>{lastDesign.name}</strong>
              {findPreset(lastDesign.presetId) && ` (${findPreset(lastDesign.presetId)?.name})`}
            </span>
            <Button onClick={() => onContinue(lastDesign)}>Continue</Button>
          </div>
        )}
        <Gallery onChoose={onChoose} />
      </main>
    </div>
  );
}
