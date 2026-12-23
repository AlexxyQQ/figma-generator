import type { Preset, TypeStyleTemplate } from '@dsg/core';

type Font = TypeStyleTemplate['value']['font'];

/** Row of the published Material 3 type scale: weight, size, line height, tracking. */
function style(
  id: string,
  label: string,
  group: string,
  font: Font,
  [fontWeight, fontSize, lineHeight, letterSpacing]: [number, number, number, number],
): TypeStyleTemplate {
  return { id, label, group, value: { font, fontWeight, fontSize, lineHeight, letterSpacing } };
}

/** Material 3 type scale: five groups of three sizes. */
export const typography: Preset['typography'] = {
  styles: [
    style('displayLarge', 'Display large', 'Display', 'heading', [400, 57, 64, -0.25]),
    style('displayMedium', 'Display medium', 'Display', 'heading', [400, 45, 52, 0]),
    style('displaySmall', 'Display small', 'Display', 'heading', [400, 36, 44, 0]),
    style('headlineLarge', 'Headline large', 'Headline', 'heading', [400, 32, 40, 0]),
    style('headlineMedium', 'Headline medium', 'Headline', 'heading', [400, 28, 36, 0]),
    style('headlineSmall', 'Headline small', 'Headline', 'heading', [400, 24, 32, 0]),
    style('titleLarge', 'Title large', 'Title', 'heading', [400, 22, 28, 0]),
    style('titleMedium', 'Title medium', 'Title', 'heading', [500, 16, 24, 0.15]),
    style('titleSmall', 'Title small', 'Title', 'heading', [500, 14, 20, 0.1]),
    style('bodyLarge', 'Body large', 'Body', 'body', [400, 16, 24, 0.5]),
    style('bodyMedium', 'Body medium', 'Body', 'body', [400, 14, 20, 0.25]),
    style('bodySmall', 'Body small', 'Body', 'body', [400, 12, 16, 0.4]),
    style('labelLarge', 'Label large', 'Label', 'body', [500, 14, 20, 0.1]),
    style('labelMedium', 'Label medium', 'Label', 'body', [500, 12, 16, 0.5]),
    style('labelSmall', 'Label small', 'Label', 'body', [500, 11, 16, 0.5]),
  ],
  roles: {
    display: 'displayMedium',
    headingLg: 'headlineLarge',
    headingMd: 'headlineSmall',
    headingSm: 'titleLarge',
    bodyLg: 'bodyLarge',
    bodyMd: 'bodyMedium',
    bodySm: 'bodySmall',
    label: 'labelLarge',
    caption: 'labelSmall',
  },
};
