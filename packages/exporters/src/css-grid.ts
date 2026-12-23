import type { Breakpoint, DesignSystem } from '@dsg/core';
import { toKebabCase } from '@dsg/core';
import { px } from './css-format';

type Variables = Record<string, string>;

export function gridVariables({ layout }: DesignSystem): Variables {
  const variables: Variables = {};
  for (const breakpoint of layout.breakpoints) {
    const prefix = `--grid-${toKebabCase(breakpoint.id)}`;
    variables[`${prefix}-min-width`] = px(breakpoint.minWidth);
    variables[`${prefix}-columns`] = String(breakpoint.columns);
    variables[`${prefix}-gutter`] = px(breakpoint.gutter);
    variables[`${prefix}-margin`] = px(breakpoint.margin);
    variables[`${prefix}-max-width`] = breakpoint.maxWidth ? px(breakpoint.maxWidth) : 'none';
  }
  return variables;
}

/** Media queries cannot read variables, so the breakpoint numbers are written out. */
export function compactMediaQuery({ layout }: DesignSystem): string | undefined {
  const firstLarger = layout.breakpoints.find((breakpoint) => breakpoint.device !== 'mobile');
  return firstLarger && firstLarger.minWidth > 0
    ? `(width < ${firstLarger.minWidth}px)`
    : undefined;
}

function currentGrid({ columns, gutter, margin, maxWidth }: Breakpoint): string {
  // The max width is for content, so the side margins sit outside it.
  const containerWidth = maxWidth ? px(maxWidth + margin * 2) : 'none';
  return [
    `--ds-columns: ${columns};`,
    `--ds-gutter: ${px(gutter)};`,
    `--ds-margin: ${px(margin)};`,
    `--ds-container-width: ${containerWidth};`,
  ].join(' ');
}

/** `.ds-container` and `.ds-grid`, which follow the breakpoints of the style. */
export function gridStylesheet({ layout }: DesignSystem): string {
  const [first, ...rest] = layout.breakpoints;
  if (!first) return '';
  const larger = rest
    .filter((breakpoint) => breakpoint.minWidth > 0)
    .map(
      (breakpoint) =>
        `@media (min-width: ${breakpoint.minWidth}px) {\n  :root { ${currentGrid(breakpoint)} }\n}`,
    );
  return [
    `:root { ${currentGrid(first)} }`,
    ...larger,
    [
      '.ds-container {',
      '  box-sizing: border-box;',
      '  width: 100%;',
      '  max-width: var(--ds-container-width);',
      '  margin-inline: auto;',
      '  padding-inline: var(--ds-margin);',
      '}',
    ].join('\n'),
    [
      '.ds-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(var(--ds-columns), minmax(0, 1fr));',
      '  column-gap: var(--ds-gutter);',
      '}',
    ].join('\n'),
  ].join('\n\n');
}
