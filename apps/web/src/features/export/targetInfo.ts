/** What each target is for, in words for designers. A target without an entry just has no text. */
export const TARGET_DESCRIPTIONS: Record<string, string> = {
  figma: 'Builds variables, styles and components in Figma with our plugin.',
  css: 'One stylesheet of CSS variables for light and dark mode. Works on any website.',
  tailwind: 'A Tailwind theme with your colors, type, spacing and corners.',
  tokens: 'A standard design-tokens JSON file that other design tools can read.',
  html: 'A documentation page and plain HTML components. Open it in any browser.',
  react: 'A small TypeScript package with your components and tokens, and no other libraries.',
  flutter: 'A Flutter theme and widgets built from your design tokens.',
};

export type OptionControl =
  | {
      kind: 'choice';
      label: string;
      hint?: string;
      choices: readonly { value: string; label: string }[];
    }
  | { kind: 'toggle'; label: string };

/** Options with a control. Any other option a target has keeps its default and is not shown. */
export const OPTION_CONTROLS: Record<string, OptionControl> = {
  fontUnit: {
    kind: 'choice',
    label: 'Font size unit',
    hint: 'rem follows the font size people set in their browser. px stays fixed.',
    choices: [
      { value: 'rem', label: 'rem' },
      { value: 'px', label: 'px' },
    ],
  },
  include: {
    kind: 'choice',
    label: 'What to include',
    choices: [
      { value: 'components', label: 'Components and tokens' },
      { value: 'tokens', label: 'Tokens only' },
    ],
  },
  googleFonts: { kind: 'toggle', label: 'Load the fonts from Google Fonts' },
  materialImport: {
    kind: 'choice',
    label: 'Material package',
    hint: 'Flutter 3.47 moved Material to its own package. Choose Built in for older versions.',
    choices: [
      { value: 'material_ui', label: 'material_ui' },
      { value: 'flutter', label: 'Built in' },
    ],
  },
};

/** Whether the control can show this default. A value it does not know would give a blank control. */
export function controlFits(control: OptionControl, value: unknown): boolean {
  if (control.kind === 'toggle') return typeof value === 'boolean';
  return control.choices.some((choice) => choice.value === value);
}
