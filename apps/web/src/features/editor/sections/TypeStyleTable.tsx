import { Fragment } from 'react';
import styles from './section.module.css';
import { TypeStyleRow } from './TypeStyleRow';
import type { SectionProps } from './types';

export function TypeStyleTable({ designSystem, changes, set }: SectionProps) {
  const { styles: typeStyles } = designSystem.typography;
  return (
    <div className={styles.list}>
      {typeStyles.map((style, index) => (
        <Fragment key={style.id}>
          {style.group !== typeStyles[index - 1]?.group && (
            <p className={styles.caption}>{style.group}</p>
          )}
          <TypeStyleRow style={style} changes={changes} set={set} />
        </Fragment>
      ))}
    </div>
  );
}
