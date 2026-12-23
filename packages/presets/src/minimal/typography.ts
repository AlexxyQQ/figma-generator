import { type Preset, sameNames, TEXT_STYLE_NAMES } from '@dsg/core';

export const typography: Preset['typography'] = {
  styles: [
    {
      id: 'display',
      label: 'Display',
      group: 'Display',
      value: { font: 'heading', fontWeight: 700, fontSize: 48, lineHeight: 56, letterSpacing: -1 },
    },
    {
      id: 'headingLg',
      label: 'Heading large',
      group: 'Heading',
      value: {
        font: 'heading',
        fontWeight: 600,
        fontSize: 32,
        lineHeight: 40,
        letterSpacing: -0.6,
      },
    },
    {
      id: 'headingMd',
      label: 'Heading medium',
      group: 'Heading',
      value: {
        font: 'heading',
        fontWeight: 600,
        fontSize: 24,
        lineHeight: 32,
        letterSpacing: -0.4,
      },
    },
    {
      id: 'headingSm',
      label: 'Heading small',
      group: 'Heading',
      value: {
        font: 'heading',
        fontWeight: 600,
        fontSize: 18,
        lineHeight: 28,
        letterSpacing: -0.2,
      },
    },
    {
      id: 'bodyLg',
      label: 'Body large',
      group: 'Body',
      value: { font: 'body', fontWeight: 400, fontSize: 18, lineHeight: 28, letterSpacing: 0 },
    },
    {
      id: 'bodyMd',
      label: 'Body medium',
      group: 'Body',
      value: { font: 'body', fontWeight: 400, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
    },
    {
      id: 'bodySm',
      label: 'Body small',
      group: 'Body',
      value: { font: 'body', fontWeight: 400, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
    },
    {
      id: 'label',
      label: 'Label',
      group: 'Label',
      value: { font: 'body', fontWeight: 500, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
    },
    {
      id: 'caption',
      label: 'Caption',
      group: 'Caption',
      value: { font: 'body', fontWeight: 400, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
    },
  ],
  roles: sameNames(TEXT_STYLE_NAMES),
};
