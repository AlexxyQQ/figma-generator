import type { Breakpoint, DesignSystem } from '@dsg/core';
import { gridGeometry, sampleWidth } from './grid';
import styles from './LayoutSection.module.css';
import { Section } from './Section';
import text from './text.module.css';
import views from './views.module.css';

/** Pixels are drawn in a coordinate system of this height, so every grid has the same scale. */
const DRAWING_HEIGHT = 160;

const px = (value: number) => `${Math.round(value * 10) / 10}px`;

function range(breakpoint: Breakpoint, next: Breakpoint | undefined): string {
  return next
    ? `${breakpoint.minWidth} to ${next.minWidth - 1}px`
    : `${breakpoint.minWidth}px and up`;
}

function GridDrawing({ breakpoint, viewport }: { breakpoint: Breakpoint; viewport: number }) {
  const grid = gridGeometry(breakpoint, viewport);
  return (
    <svg
      viewBox={`0 0 ${viewport} ${DRAWING_HEIGHT}`}
      className={styles.drawing}
      aria-hidden="true"
    >
      <rect width={viewport} height={DRAWING_HEIGHT} className={styles.screen} />
      <rect x={grid.left} width={grid.width} height={DRAWING_HEIGHT} className={styles.gridBox} />
      {grid.columns.map((column) => (
        <rect
          key={column.x}
          x={column.x}
          width={column.width}
          height={DRAWING_HEIGHT}
          className={styles.column}
        />
      ))}
    </svg>
  );
}

export function LayoutSection({ designSystem }: { designSystem: DesignSystem }) {
  const { breakpoints } = designSystem.layout;
  const samples = breakpoints.map((_, index) => sampleWidth(breakpoints, index));
  const widest = Math.max(...samples);
  return (
    <Section title="Layout">
      <p className={`${text.bodySm} ${views.caption}`}>
        Each grid is drawn on the widest screen it covers, all at the same scale. Use “Show grid”
        above to put it on top of any tab.
      </p>
      <ul className={styles.list}>
        {breakpoints.map((breakpoint, index) => {
          const viewport = samples[index] ?? 0;
          const column = gridGeometry(breakpoint, viewport).columnWidth;
          return (
            <li key={breakpoint.id} className={styles.item}>
              <div className={styles.frame} style={{ width: `${(viewport / widest) * 100}%` }}>
                <GridDrawing breakpoint={breakpoint} viewport={viewport} />
              </div>
              <div className={styles.info}>
                <span className={text.label}>{breakpoint.label}</span>
                <span className={`${text.caption} ${views.caption}`}>
                  {range(breakpoint, breakpoints[index + 1])} · {breakpoint.device}
                </span>
                <dl className={`${styles.facts} ${text.caption}`}>
                  <div>
                    <dt>Columns</dt>
                    <dd>{breakpoint.columns}</dd>
                  </div>
                  <div>
                    <dt>Column</dt>
                    <dd>{px(column)}</dd>
                  </div>
                  <div>
                    <dt>Gutter</dt>
                    <dd>{px(breakpoint.gutter)}</dd>
                  </div>
                  <div>
                    <dt>Margin</dt>
                    <dd>{px(breakpoint.margin)}</dd>
                  </div>
                  <div>
                    <dt>Max content width</dt>
                    <dd>{breakpoint.maxWidth === null ? 'None' : px(breakpoint.maxWidth)}</dd>
                  </div>
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
