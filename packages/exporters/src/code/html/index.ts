import type { FontUnit } from '../../css-format';
import { readmeFor } from '../readme';
import type { ExportTarget } from '../target';
import { componentsCss, type Include, tokensCss } from '../ui-sources';
import { DOCS_CSS, DOCS_JS } from './docs-assets';
import { documentationPage } from './page';

export interface HtmlTargetOptions {
  include: Include;
  fontUnit: FontUnit;
  /** Adds links to Google Fonts. Opening the page then asks a third party for the fonts. */
  googleFonts: boolean;
}

export const htmlTarget: ExportTarget<HtmlTargetOptions> = {
  id: 'html',
  label: 'HTML and CSS',
  defaultOptions: { include: 'components', fontUnit: 'rem', googleFonts: true },
  build(designSystem, { include, fontUnit, googleFonts }) {
    const components = include === 'components';
    const usage = [
      '<link rel="stylesheet" href="tokens.css" />',
      ...(components
        ? [
            '<link rel="stylesheet" href="components.css" />',
            '',
            '<button type="button" class="ds-button ds-button--primary">Save</button>',
          ]
        : [
            '',
            '<p style="color: var(--color-text-muted); margin-block: var(--space-md)">Text</p>',
          ]),
    ].join('\n');
    return [
      { path: 'index.html', content: documentationPage(designSystem, { components, googleFonts }) },
      { path: 'tokens.css', content: tokensCss(designSystem, { fontUnit, include }) },
      ...(components ? [{ path: 'components.css', content: componentsCss() }] : []),
      { path: 'docs.css', content: DOCS_CSS },
      { path: 'docs.js', content: DOCS_JS },
      readmeFor(designSystem, {
        title: 'HTML and CSS',
        about: components
          ? 'A documentation page with every color, text style, spacing step, the grid, and each component in all its states with code to copy. The same `tokens.css` and `components.css` work in your own pages.'
          : 'A documentation page with every color, text style, spacing step and the grid. `tokens.css` holds the variables for your own pages.',
        install: [
          'Open `index.html` by double-clicking it. It needs no server.',
          `Copy ${components ? '`tokens.css` and `components.css`' : '`tokens.css`'} into your project. \`index.html\`, \`docs.css\` and \`docs.js\` are only for the documentation page.`,
          'Link the files in the head of your pages, before your own styles.',
          'Set `data-theme="dark"` or `data-theme="light"` on the `html` element to choose a mode. Without it, the mode follows the system.',
        ],
        usage: { language: 'html', code: usage },
      }),
    ];
  },
};
