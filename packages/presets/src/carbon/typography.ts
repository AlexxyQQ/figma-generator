import type { Preset, TypeStyleTemplate } from '@dsg/core';

type Font = TypeStyleTemplate['value']['font'];
type Size = { fontSize: number; lineHeight: number; letterSpacing: number };

/** Sizes are Carbon's rem values times 16. Line heights are rounded to whole pixels. */
function style(
  id: string,
  label: string,
  group: string,
  font: Font,
  [fontWeight, fontSize, lineHeight, letterSpacing]: [number, number, number, number],
  compact?: Size,
): TypeStyleTemplate {
  const value = { font, fontWeight, fontSize, lineHeight, letterSpacing };
  return compact ? { id, label, group, value, compact } : { id, label, group, value };
}

export const typography: Preset['typography'] = {
  styles: [
    style('heading07', 'Heading 07', 'Heading', 'heading', [300, 54, 65, 0], {
      fontSize: 42,
      lineHeight: 50,
      letterSpacing: 0,
    }),
    style('heading06', 'Heading 06', 'Heading', 'heading', [300, 42, 50, 0], {
      fontSize: 32,
      lineHeight: 40,
      letterSpacing: 0,
    }),
    style('heading05', 'Heading 05', 'Heading', 'heading', [400, 32, 40, 0], {
      fontSize: 28,
      lineHeight: 36,
      letterSpacing: 0,
    }),
    style('heading04', 'Heading 04', 'Heading', 'heading', [400, 28, 36, 0]),
    style('heading03', 'Heading 03', 'Heading', 'heading', [400, 20, 28, 0]),
    style('heading02', 'Heading 02', 'Heading', 'heading', [600, 16, 24, 0]),
    style('heading01', 'Heading 01', 'Heading', 'heading', [600, 14, 20, 0.16]),
    style('body02', 'Body 02', 'Body', 'body', [400, 16, 24, 0]),
    style('body01', 'Body 01', 'Body', 'body', [400, 14, 20, 0.16]),
    style('bodyCompact02', 'Body compact 02', 'Body', 'body', [400, 16, 22, 0]),
    style('bodyCompact01', 'Body compact 01', 'Body', 'body', [400, 14, 18, 0.16]),
    style('label02', 'Label 02', 'Label', 'body', [400, 14, 18, 0.16]),
    style('label01', 'Label 01', 'Label', 'body', [400, 12, 16, 0.32]),
    style('helperText01', 'Helper text 01', 'Helper', 'body', [400, 12, 16, 0.32]),
    style('code02', 'Code 02', 'Code', 'mono', [400, 14, 20, 0.32]),
    style('code01', 'Code 01', 'Code', 'mono', [400, 12, 16, 0.32]),
  ],
  roles: {
    display: 'heading07',
    headingLg: 'heading04',
    headingMd: 'heading03',
    headingSm: 'heading02',
    bodyLg: 'body02',
    bodyMd: 'body01',
    bodySm: 'helperText01',
    label: 'bodyCompact01',
    caption: 'label01',
  },
};
