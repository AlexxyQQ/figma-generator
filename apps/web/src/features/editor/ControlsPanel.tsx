import type { Changes, DesignDocument, DesignSystem, Preset } from '@dsg/core';
import { RotateCcw } from 'lucide-react';
import { type ComponentType, useState } from 'react';
import { type SetChange, withChange, withoutChanges, withoutKeys } from '../../state/changes';
import { Button } from '../../ui/Button';
import { Disclosure } from '../../ui/Disclosure';
import styles from './ControlsPanel.module.css';
import { ResetLink } from './ResetLink';
import { ColorSection } from './sections/ColorSection';
import { EffectsSection } from './sections/EffectsSection';
import { LayoutSection } from './sections/LayoutSection';
import { ShapeSection } from './sections/ShapeSection';
import { SpacingSection } from './sections/SpacingSection';
import { TypographySection } from './sections/TypographySection';
import type { SectionProps } from './sections/types';

interface ControlsPanelProps {
  document: DesignDocument;
  preset: Preset;
  designSystem: DesignSystem;
  onEdit: (change: (document: DesignDocument) => DesignDocument, mergeKey?: string) => void;
}

interface SectionInfo {
  id: string;
  title: string;
  /** The settings this section owns, so it can say it was edited and reset them. */
  keys: readonly (keyof Changes)[];
  Content: ComponentType<SectionProps>;
}

const SECTIONS: readonly SectionInfo[] = [
  { id: 'color', title: 'Color', keys: ['colors'], Content: ColorSection },
  {
    id: 'typography',
    title: 'Typography',
    keys: ['headingFont', 'bodyFont', 'monoFont', 'typography'],
    Content: TypographySection,
  },
  { id: 'spacing', title: 'Spacing', keys: ['spacing', 'density'], Content: SpacingSection },
  { id: 'layout', title: 'Layout', keys: ['layout'], Content: LayoutSection },
  { id: 'shape', title: 'Shape', keys: ['corners', 'radius'], Content: ShapeSection },
  { id: 'effects', title: 'Effects', keys: ['shadows'], Content: EffectsSection },
];

export function ControlsPanel({ document, preset, designSystem, onEdit }: ControlsPanelProps) {
  const { changes } = document;
  // Only in memory: a reload starts with Color open again.
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set(['color']));

  const set: SetChange = (path, value, mergeKey) =>
    onEdit((doc) => withChange(doc, path, value), mergeKey);
  const sectionProps: SectionProps = {
    document,
    changes,
    preset,
    designSystem,
    set,
  };
  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>Customize</h2>
        <Button
          variant="quiet"
          icon={<RotateCcw size={14} aria-hidden="true" />}
          disabled={Object.keys(changes).length === 0}
          onClick={() => onEdit(withoutChanges)}
        >
          Reset all
        </Button>
      </div>
      <div className={styles.sections}>
        {SECTIONS.map(({ id, title, keys, Content }) => {
          const edited = keys.some((key) => changes[key] !== undefined);
          return (
            <Disclosure
              key={id}
              title={title}
              summary={edited ? 'Edited' : undefined}
              open={open.has(id)}
              onToggle={() => toggle(id)}
              actions={
                edited && (
                  <ResetLink
                    label={`Reset ${title.toLowerCase()} section`}
                    onClick={() => onEdit((doc) => withoutKeys(doc, keys))}
                  />
                )
              }
            >
              <Content {...sectionProps} />
            </Disclosure>
          );
        })}
      </div>
    </div>
  );
}
