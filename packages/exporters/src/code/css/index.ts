import type { CssOptions, FontUnit } from '../../css-format';
import { toCss } from '../../css-stylesheet';
import { readmeFor } from '../readme';
import type { ExportTarget } from '../target';

export interface CssTargetOptions extends CssOptions {
  fontUnit: FontUnit;
}

export const cssTarget: ExportTarget<CssTargetOptions> = {
  id: 'css',
  label: 'CSS',
  defaultOptions: { fontUnit: 'rem' },
  build(designSystem, options) {
    return [
      { path: 'design-system.css', content: toCss(designSystem, options) },
      readmeFor(designSystem, {
        title: 'CSS',
        about:
          'One stylesheet with custom properties for colors (light and dark), type, spacing, corners, shadows, motion and the grid, plus `.ds-container` and `.ds-grid`.',
        install: ['Copy `design-system.css` into your project.', 'Link it before your own styles.'],
        usage: {
          language: 'html',
          code: [
            '<link rel="stylesheet" href="design-system.css" />',
            '<main class="ds-container">',
            '  <h1 style="font: var(--text-heading-lg-weight) var(--text-heading-lg-size) / var(--text-heading-lg-line-height) var(--text-heading-lg-font)">Title</h1>',
            '  <p style="margin-block: var(--space-md); color: var(--color-text-muted)">Text</p>',
            '</main>',
          ].join('\n'),
        },
      }),
    ];
  },
};
