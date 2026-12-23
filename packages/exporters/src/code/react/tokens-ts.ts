import {
  type DesignSystem,
  fontFallbackFor,
  radiusRoles,
  resolveColor,
  type SemanticRole,
  spacingRoles,
  typeRoles,
} from '@dsg/core';
import { toCssFontFamily } from '../../css-font';
import { toShadowValue } from '../../css-format';
import { jsString, oneLine } from '../safe-text';

type Literal = string | number | boolean | null | readonly Literal[] | { [key: string]: Literal };

const round = (value: number): number => Number(value.toFixed(4));

/** TypeScript source for plain data. Every key and string goes through `jsString`. */
function literal(value: Literal, indent = ''): string {
  if (typeof value === 'string') return jsString(value);
  if (typeof value === 'number') return String(round(value));
  if (value === null || typeof value === 'boolean') return String(value);
  const inner = `${indent}  `;
  if (Array.isArray(value)) {
    return `[\n${value.map((item) => `${inner}${literal(item, inner)},`).join('\n')}\n${indent}]`;
  }
  const entries = Object.entries(value).map(
    ([key, item]) => `${inner}${jsString(key)}: ${literal(item, inner)},`,
  );
  return `{\n${entries.join('\n')}\n${indent}}`;
}

function colorsFor(designSystem: DesignSystem, mode: 'light' | 'dark'): Record<string, string> {
  const roles = Object.keys(designSystem.semantic[mode]) as SemanticRole[];
  return Object.fromEntries(
    roles.map((role) => [
      role,
      resolveColor(designSystem.palettes, designSystem.semantic[mode][role]),
    ]),
  );
}

const sizes = (entries: readonly [string, number][]): Record<string, number> =>
  Object.fromEntries(entries);

function typography(designSystem: DesignSystem): Record<string, Literal> {
  return Object.fromEntries(
    typeRoles(designSystem).map(([role, { value: style }]) => {
      return [
        role,
        {
          fontFamily: toCssFontFamily(
            style.fontFamily,
            fontFallbackFor(designSystem.typography, style.fontFamily),
          ),
          fontWeight: style.fontWeight,
          fontSize: style.fontSize,
          lineHeight: style.lineHeight,
          letterSpacing: style.letterSpacing,
        },
      ];
    }),
  );
}

/**
 * `src/tokens.ts`: the generated values as typed constants, for code that needs the numbers or
 * hex values and not CSS variables, such as a canvas or a chart.
 */
export function tokensModule(designSystem: DesignSystem): string {
  const exported = (name: string, comment: string, value: Literal): string =>
    `/** ${comment} */\nexport const ${name} = ${literal(value)} as const;`;
  const { shadows, layout, palettes } = designSystem;
  return `${[
    `// Generated for ${oneLine(designSystem.meta.name)}. Change the design, then export again.`,
    exported('colors', 'Semantic colors as hex, for each mode.', {
      light: colorsFor(designSystem, 'light'),
      dark: colorsFor(designSystem, 'dark'),
    }),
    exported('palettes', 'The color ramps. They are the same in both modes.', palettes),
    exported('spacing', 'Spacing roles in pixels.', sizes(spacingRoles(designSystem))),
    exported('radius', 'Corner radius roles in pixels.', sizes(radiusRoles(designSystem))),
    exported(
      'shadows',
      'Shadows as CSS `box-shadow` values.',
      Object.fromEntries(
        Object.entries(shadows).map(([level, layers]) => [level, toShadowValue(layers)]),
      ),
    ),
    exported(
      'typography',
      'Text styles in pixels. `fontFamily` is a CSS value.',
      typography(designSystem),
    ),
    exported(
      'breakpoints',
      'Grid breakpoints, smallest first. A grid applies from `minWidth` up.',
      layout.breakpoints.map(({ id, label, minWidth, columns, gutter, margin, maxWidth }) => ({
        id,
        label,
        minWidth,
        columns,
        gutter,
        margin,
        maxWidth,
      })),
    ),
    `export type ColorRole = keyof typeof colors.light;\nexport type SpacingRole = keyof typeof spacing;\nexport type TextRole = keyof typeof typography;`,
  ].join('\n\n')}\n`;
}
