# Add a style

A style is a **preset**: plain data in a folder under `packages/presets/src`. You do not change the
engine, the web app, the exports or the plugin. This guide adds a style called "Paper-style" by copying
Minimal and changing it step by step.

You need the setup from [CONTRIBUTING.md](../CONTRIBUTING.md#set-up) (`pnpm install` done).

## What a style holds

| Part | What it is | Where |
| --- | --- | --- |
| Colors | A method, seeds for 7 palettes, and a table that says which shade each of 37 roles uses in light and dark. | `index.ts`, `semantic.ts` |
| Fonts | A heading, body and mono family. | `index.ts` |
| Type scale | Your own text styles (any names, any number) and a table that maps the 9 fixed roles to them. | `typography.ts` |
| Spacing and radius | Your own steps, and a table that maps the fixed role names to them. | `index.ts` |
| Layout | Breakpoints with columns, gutter, margin and maximum width. | `index.ts` |
| Shadows, motion, border widths | Shadow layers, durations and easings, line widths. | `index.ts` |
| Components | Sizes and shapes of the five components. | `index.ts` |
| Looks | Optional. The parts of the default component look table that this style changes. | `index.ts` |
| Variants | Four ready-made versions of the style. | `variants.ts` |

The type is `Preset` in `packages/core/src/schema/preset.ts`. TypeScript checks the shape as you edit.

### Scales and roles

Components never ask for "the 16px step". They ask for a **role**, such as the spacing role `md`, the
radius role `lg` or the text role `bodyMd`. Each style has its own **scale** (the steps it really uses)
and a table that points each role at one step:

- Text roles: `display`, `headingLg`, `headingMd`, `headingSm`, `bodyLg`, `bodyMd`, `bodySm`, `label`,
  `caption`.
- Spacing roles: `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`.
- Radius roles: `none`, `sm`, `md`, `lg`, `full`.

Every role must point at a step that exists. Two roles can share one step, and a step does not need a
role. Material-style has 15 text styles and only 9 are role targets.

## 1. Copy a preset folder

Start from the style that is closest to what you want. Minimal uses `oklch` colors and has the same
step names as the roles. Material-style uses `materialTones`. Carbon-style uses `fixed` colors and
its own names.

```sh
cp -R packages/presets/src/minimal packages/presets/src/paper
```

| File | What it holds |
| --- | --- |
| `index.ts` | The preset itself. |
| `semantic.ts` | The shade each color role uses, for light and dark mode. |
| `typography.ts` | The type scale and the role table. |
| `variants.ts` | The four variants. |

## 2. Name it

In `packages/presets/src/paper/index.ts`, change the export name, `id`, `name`, `description` and
`disclaimer`:

```ts
export const paper: Preset = {
  id: 'paper',
  name: 'Paper-style',
  version: 1,
  description: 'Warm off-white surfaces, serif headings and soft shadows.',
  disclaimer: 'An original style made for this project. It is not based on any company’s design.',
```

- `id` is lower case and unique. It is saved in designs and share links, so never change it later.
- `version` is saved in designs. Raise it when a change would alter old designs.
- The name ends in **"-style"**. Never use another company's name on its own as a style name. If the style
  follows a public design system, say so in the `disclaimer` (see
  [Disclaimers and licenses](#disclaimers-and-licenses)).

## 3. Choose the colors

`colorMethod` decides how shades are made. `seeds` give the starting color of each palette.

| `colorMethod` | Step names | How shades are made |
| --- | --- | --- |
| `oklch` | `0`, `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`, `950`, `1000` | Evenly spaced lightness in OKLCH. `0` is white and `1000` is black. The exact seed replaces the nearest step when that keeps the order. |
| `materialTones` | `0`, `4`, `6`, `10`, `12`, `17`, `20`, `22`, `24`, `30`, `40`, `50`, `60`, `70`, `80`, `87`, `90`, `92`, `94`, `95`, `96`, `98`, `99`, `100` | Material tonal palettes. The seed keeps its hue and chroma but usually does not appear as a shade. |
| `fixed` | Whatever you write in `palettes` | Your own hex values, used exactly. |

A step name is a string of digits (or any text for `fixed`). `ref('neutral', 650)` is not valid when the
method has no step 650.

### Seeds

There are seven palettes: `brand`, `secondary`, `neutral`, `danger`, `warning`, `success`, `info`. Each
needs a seed:

- A fixed color: a six-digit lower-case hex such as `'#9a3412'`.
- `fromBrand`: worked out from the brand color, so it follows the user's choice. `chromaScale`
  multiplies the brand's chroma and `hueShift` turns the hue in degrees.

`brand` must be a fixed hex. Change the brand seed of the copy:

```ts
seeds: {
  brand: '#9a3412',
```

Leave the other seeds as they are. `neutral` has `chromaScale: 0.05`, so a warm brand gives warm grays.
That is what makes Paper-style look like paper.

### Fixed palettes

With `colorMethod: 'fixed'` you write every shade by hand in `palettes` (see
`packages/presets/src/carbon/palettes.ts`). All seven palettes need at least two shades. When a user
changes a palette's color, the engine builds that palette again with the same step names and the same
lightness curve, and leaves the other palettes alone. A palette the user does not touch is used exactly
as you wrote it.

### The role table

`semantic.ts` lists every color role for `light` and `dark`. Each role points at one shade with
`ref(palette, step)`. All 37 roles must be present in both modes. Change only what you need.

Keep this rule: **`surfaceSunken` must differ from both `background` and `surface`**, in both modes.
Components use it for gray fills such as disabled buttons and neutral badges. If it matches the page or a
card, those parts vanish. A test checks it.

## 4. Choose fonts

```ts
fonts: {
  heading: { name: 'Lora', fallback: 'serif' },
  body: { name: 'Source Sans 3', fallback: 'sans-serif' },
  mono: { name: 'JetBrains Mono', fallback: 'monospace' },
},
```

Use fonts from **Google Fonts only**, spelled as Google Fonts spells them. The web preview loads them
from there, and Figma has Google Fonts available. Do not add font files to the repository and do not use
a font that belongs to a company's brand (for example Apple's system font). A family Figma does not have
is replaced by Inter, and the plugin warns the user. If your inspiration uses a font that is not on Google
Fonts, pick a close one and say so in the `description`.

## 5. Write the type scale

`typography.ts` has two parts. `styles` is your scale. `roles` maps the 9 text roles to style ids.

```ts
{
  id: 'quote',
  label: 'Quote',
  group: 'Body',
  value: { font: 'heading', fontWeight: 400, fontSize: 24, lineHeight: 32, letterSpacing: 0 },
},
```

Add this after the `caption` entry in `styles`. It is a style that no role uses, which is allowed.

- `id` is unique in the scale. `label` is what people read. `group` is the heading in lists.
- `font` is `heading`, `body` or `mono`. The real family comes from `fonts`, so a user's font change
  reaches every style.
- Sizes are pixels. `lineHeight` must not be less than `fontSize`.
- Add `compact: { fontSize, lineHeight, letterSpacing }` for a smaller size on phones. It must not be
  larger than the full size. Styles larger than 28px get a phone size by themselves when you leave it
  out. Phone sizes are used by the preview, Figma, Flutter and the CSS-based exports (CSS, HTML, React,
  Tailwind). The design token files do not have them.
- Minimal's `roles: sameNames(TEXT_STYLE_NAMES)` means each role has a style of the same name. When your
  ids differ, write the table out: `bodyMd: 'body02'`.

## 6. Spacing and radius

In `index.ts`, the copy has this for radius. Replace the `radius` block:

```ts
radius: {
  steps: steps([
    ['none', 0],
    ['soft', 6],
    ['round', 14],
    ['pill', 9999],
  ]),
  roles: { none: 'none', sm: 'soft', md: 'soft', lg: 'round', full: 'pill' },
},
```

The block no longer uses `RADIUS_NAMES`, so remove it from the `import` at the top of `index.ts`.
TypeScript and the linter report an unused import otherwise.

`steps([[id, value], ...])` makes the step list (`label` equals `id`). Write the objects out yourself when
you want a different label. Spacing works the same way and also has a `base`, the unit of the style (4 in
Minimal). The user can switch it to 4, 5, 6 or 8 and every step scales. Cupertino-style shows spacing
steps with their own names.

Values are pixels. The step that the `full` role points at counts as "fully round": the user's corner
settings leave it alone (except Square). Use a large value such as 9999 for it.

## 7. Set up the layout

`layout.breakpoints` is a list from the narrowest screen to the widest. Each has an `id`, a `label`, a
`minWidth`, the number of `columns`, `gutter`, `margin`, a `maxWidth` (or `null`) and a `device`
(`mobile`, `tablet` or `desktop`). The rules, checked for every style and for every change a user makes:

- The first breakpoint starts at 0, and each one starts wider than the one before.
- The columns must fit: the width of a column at the narrowest screen of each breakpoint is above 0.

Paper-style keeps Minimal's grid. To cap the content width, change the `maxWidth` of the `large`
breakpoint from `1280` to `1120`.

## 8. Shadows, motion and border widths

Shadows have four levels: `none`, `sm`, `md` and `lg`. Each is a list of layers with `x`, `y`, `blur`,
`spread`, `opacity` (0 to 1), a six-digit hex `color` and `inset`. A warm shadow suits paper. In the `sm`
level of the copy, change the color:

```ts
sm: [{ x: 0, y: 1, blur: 2, spread: 0, opacity: 0.06, color: '#3b2a1a', inset: false }],
```

`motion` has `durations` (milliseconds) and `easings` (the four numbers of a CSS `cubic-bezier`).
`border.widths` is a list of line widths. Each is a scale like the others, with your own step names.

## 9. Components and looks

`components` sets sizes and shapes: heights, the radius **role** each component uses, the spacing and
shadow role of the card, whether the card has a border, and `inputStyle` (`outlined`, `filled` or
`underlined`). Values must be role names, not step names. Paper-style keeps Minimal's values.

`looks` is optional. By default every component uses the table in
`packages/core/src/component-looks.ts`: which color role fills, colors the text and draws the border,
per state. A style only writes what differs. Carbon-style turns the outline button into a filled one on
hover. Add this to Paper-style, after `components`:

```ts
looks: {
  button: { outline: { hover: { fill: 'primarySubtle', text: 'primaryText', border: 'primary' } } },
},
```

Rules for `looks`:

- The merge goes deep, so you name only the states you change.
- A role you write replaces the one in the table. Setting a part to `undefined` removes it, for example
  a `border`.
- Use roles that read well together. Contrast tests cover the pairs listed in
  `packages/core/src/contrast/pairs.ts`.

## 10. Write the four variants

`variants.ts` must hold exactly four variants. The first has the id `default`, a plain name and **empty
`changes`**. The other three each set `headingFont`, `corners`, `density` and `shadows`, so variants
differ in more than color, and the combination of fonts, corners, density and shadows must be different in
each.

Allowed values:

| Setting | Values |
| --- | --- |
| `corners` | `square`, `small`, `medium`, `large`, `pill` |
| `density` | `compact`, `default`, `comfortable` |
| `shadows` | `none`, `subtle`, `strong` |
| `colors` | Any palette name, with a six-digit hex. |
| `typography`, `spacing`, `layout`, `radius` | The same settings a user can change. See `changesSchema` in `packages/core/src/schema/document.ts`. |

Replace `variants.ts` with this:

```ts
import type { Preset } from '@dsg/core';

export const variants: Preset['variants'] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Warm paper tones and serif headings.',
    changes: {},
  },
  {
    id: 'river',
    name: 'River',
    description: 'Cool teal with large corners and roomy controls.',
    changes: {
      colors: { brand: '#0e7490' },
      headingFont: 'Lora',
      bodyFont: 'Source Sans 3',
      corners: 'large',
      density: 'comfortable',
      shadows: 'subtle',
    },
  },
  {
    id: 'moss',
    name: 'Moss',
    description: 'Deep green with square corners and no shadows.',
    changes: {
      colors: { brand: '#2f7d4a' },
      headingFont: 'Merriweather',
      bodyFont: 'Source Sans 3',
      corners: 'square',
      density: 'compact',
      shadows: 'none',
    },
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'Warm orange with pill shapes and strong shadows.',
    changes: {
      colors: { brand: '#c2410c' },
      headingFont: 'Playfair Display',
      bodyFont: 'Lato',
      corners: 'pill',
      density: 'default',
      shadows: 'strong',
    },
  },
];
```

## 11. Register it

In `packages/presets/src/index.ts`, import the preset and add it to `PRESETS`. The order is the order in
the gallery.

```ts
import { paper } from './paper';

export const PRESETS: readonly Preset[] = [minimal, material, carbon, cupertino, paper];
```

Keep the other imports as they are.

## 12. Run the tests

```sh
pnpm --filter @dsg/presets test
```

Every style and variant must pass these checks:

- Four variants with unique ids and names, the first without changes, the others different from each
  other in fonts, corners, density or shadows.
- Every semantic role exists in both modes and points at a shade the palette has.
- `surfaceSunken` differs from `background` and `surface`.
- Every role points at a real type, spacing or radius step, and step ids are unique.
- Text sizes are sane: line height at least the font size, phone sizes no larger than the full size.
- Breakpoints start at 0 and get wider.
- Every palette has a seed, and component settings use role names that exist.
- The generated design passes the schema.
- **Contrast**: no failing pair in light and dark, **without** the automatic fix. The shades you chose
  must already be readable.

### Reading a failure

A shade that does not exist:

```
Error: Preset color "textMuted" (light) points at neutral.650, which does not exist
```

Use a step from the table in step 3.

A role that points at a missing step:

```
Role "md" points at missing step "medium"
```

Fix the role table or add the step.

A contrast failure lists the pair and its ratio, for example `foreground: "textMuted"` with
`ratio: 1.63`. Text needs 4.5 and borders and focus rings need 3. Point the role at a darker shade in
light mode or a lighter one in dark mode, or change the seed. Do not rely on the user turning on the
contrast fix.

A style that uses `fixed` colors also has to pass contrast with the fix on, for 150 random brand colors.

## 13. Run all checks and look at it

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm dev
```

The style is in the gallery. Open each variant and look at Components, Foundations and Example app in
light and dark. Open **Export** and check that the Figma, HTML, React and Flutter exports for it work. See
[CONTRIBUTING.md](../CONTRIBUTING.md#tests) for the export checks.

## Disclaimers and licenses

- Every style has a `disclaimer`. It is shown in the web app, written on the Figma Cover page and put in
  the README of every export.
- A style you made yourself says that it is original, as Minimal does.
- A style that follows a public design system says so, names the owner, and says it is not affiliated with
  or endorsed by them. Cupertino-style does this: "Inspired by Apple’s iOS design guidelines. Not
  affiliated with or endorsed by Apple."
- Use only values that are published for anyone to use, such as sizes and role names in public guidelines
  or in a package with a license that allows it. Do not copy logos, trademarks, icons, illustrations or
  font files.
- Add the style to [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) with the public material it is based
  on, and the license of that material.
- Only open a pull request for a style you have the right to share under the project's MIT license.
