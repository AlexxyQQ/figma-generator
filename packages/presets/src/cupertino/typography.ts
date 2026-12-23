import type { Preset, TypeStyleTemplate } from '@dsg/core';

/** Sizes and line heights follow the iOS text styles published in Apple's Human Interface Guidelines. */
function style(
  id: string,
  label: string,
  group: string,
  [fontWeight, fontSize, lineHeight]: [number, number, number],
): TypeStyleTemplate {
  const font = group === 'Title' ? 'heading' : 'body';
  return { id, label, group, value: { font, fontWeight, fontSize, lineHeight, letterSpacing: 0 } };
}

export const typography: Preset['typography'] = {
  styles: [
    style('largeTitle', 'Large Title', 'Title', [700, 34, 41]),
    style('title1', 'Title 1', 'Title', [700, 28, 34]),
    style('title2', 'Title 2', 'Title', [700, 22, 28]),
    style('title3', 'Title 3', 'Title', [600, 20, 25]),
    style('headline', 'Headline', 'Text', [600, 17, 22]),
    style('body', 'Body', 'Text', [400, 17, 22]),
    style('callout', 'Callout', 'Text', [400, 16, 21]),
    style('subhead', 'Subhead', 'Text', [400, 15, 20]),
    style('footnote', 'Footnote', 'Small', [400, 13, 18]),
    style('caption1', 'Caption 1', 'Small', [400, 12, 16]),
    style('caption2', 'Caption 2', 'Small', [400, 11, 13]),
  ],
  roles: {
    display: 'largeTitle',
    headingLg: 'title1',
    headingMd: 'title2',
    headingSm: 'title3',
    bodyLg: 'body',
    bodyMd: 'subhead',
    bodySm: 'footnote',
    label: 'headline',
    caption: 'caption1',
  },
};
