import { generate, type Preset, type PresetVariant } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { useMemo } from 'react';
import { createDocument } from '../../state/changes';
import { useGoogleFonts } from '../preview/googleFonts';
import { MiniPreview } from '../preview/MiniPreview';
import styles from './Gallery.module.css';

interface GalleryProps {
  onChoose: (preset: Preset, variant: PresetVariant) => void;
}

export function Gallery({ onChoose }: GalleryProps) {
  const sections = useMemo(
    () =>
      PRESETS.map((preset) => ({
        preset,
        cards: preset.variants.map((variant) => ({
          variant,
          designSystem: generate(preset, createDocument(preset, variant)),
        })),
      })),
    [],
  );
  const allDesigns = useMemo(
    () => sections.flatMap((section) => section.cards.map((card) => card.designSystem)),
    [sections],
  );
  useGoogleFonts(allDesigns);

  return (
    <div className={styles.sections}>
      {sections.map(({ preset, cards }) => (
        <section key={preset.id} className={styles.section} aria-labelledby={`style-${preset.id}`}>
          <header className={styles.header}>
            <h2 id={`style-${preset.id}`} className={styles.name}>
              {preset.name}
            </h2>
            <p className={styles.description}>{preset.description}</p>
            <p className={styles.disclaimer}>{preset.disclaimer}</p>
          </header>
          <ul className={styles.grid}>
            {cards.map(({ variant, designSystem }) => (
              <li key={variant.id} className={styles.card}>
                <div className={styles.thumb} aria-hidden="true">
                  <MiniPreview designSystem={designSystem} />
                </div>
                <div className={styles.meta}>
                  <h3 className={styles.variant}>
                    <button
                      type="button"
                      className={styles.choose}
                      aria-label={`${preset.name}, ${variant.name}`}
                      onClick={() => onChoose(preset, variant)}
                    >
                      {variant.name}
                    </button>
                  </h3>
                  <p className={styles.variantText}>{variant.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
