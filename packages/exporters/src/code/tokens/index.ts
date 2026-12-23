import { readmeFor } from '../readme';
import type { ExportTarget } from '../target';
import { dtcgDocument } from './dtcg';

export type TokensTargetOptions = Record<string, never>;

const asJson = (document: object): string => `${JSON.stringify(document, null, 2)}\n`;

export const tokensTarget: ExportTarget<TokensTargetOptions> = {
  id: 'tokens',
  label: 'Design tokens (DTCG)',
  defaultOptions: {},
  build(designSystem) {
    return [
      { path: 'tokens.light.json', content: asJson(dtcgDocument(designSystem, 'light')) },
      { path: 'tokens.dark.json', content: asJson(dtcgDocument(designSystem, 'dark')) },
      readmeFor(designSystem, {
        title: 'Design tokens',
        about:
          'Design tokens in the Design Tokens Community Group format (2025.10), one file for each color mode. Both files hold the same palette, type, spacing, corners, shadows, motion and grid. Only the semantic colors differ, and they point at the palette.',
        install: [
          'Open your design tool or token tool and import `tokens.light.json`. Import `tokens.dark.json` as a second mode or collection.',
          'Figma can import these files as variables.',
        ],
        usage: {
          language: 'json',
          code: '{\n  "color": {\n    "primary": { "$type": "color", "$value": "{palette.brand.600}" }\n  }\n}',
        },
      }),
    ];
  },
};
