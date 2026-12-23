import type { FontUnit } from '../../css-format';
import { readmeFor } from '../readme';
import type { ExportTarget } from '../target';
import { tailwindTheme } from './theme';

export interface TailwindTargetOptions {
  fontUnit: FontUnit;
}

export const tailwindTarget: ExportTarget<TailwindTargetOptions> = {
  id: 'tailwind',
  label: 'Tailwind CSS',
  defaultOptions: { fontUnit: 'rem' },
  build(designSystem, { fontUnit }) {
    return [
      { path: 'theme.css', content: tailwindTheme(designSystem, fontUnit) },
      readmeFor(designSystem, {
        title: 'Tailwind CSS theme',
        about:
          'A Tailwind CSS v4 theme with the colors (light and dark), fonts, text sizes, spacing, corners, shadows, easings and breakpoints of this style. It adds to the default theme. Names use roles, such as `p-md`, in every style. The style’s own step names are in the CSS and design tokens exports.',
        install: [
          'Use Tailwind CSS v4.',
          'Copy `theme.css` next to your main stylesheet.',
          'Import it after Tailwind: `@import "tailwindcss"; @import "./theme.css";`.',
        ],
        usage: {
          language: 'html',
          code: [
            '<button class="rounded-md bg-primary p-md text-body-md text-on-primary shadow-sm">',
            '  Save',
            '</button>',
            '<h1 class="font-heading text-heading-lg text-text">Title</h1>',
            '<p class="text-text-muted medium:text-body-lg">Larger text from the medium breakpoint.</p>',
          ].join('\n'),
        },
      }),
    ];
  },
};
