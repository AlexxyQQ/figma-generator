# Add a style

A style is a **preset**: plain data in a folder under `packages/presets/src`. You do not change the
engine, the web app or the plugin. This guide adds a style called "Paper-style" by copying Minimal.

You need the setup from the [README](../README.md#development) (`pnpm install` done).

## 1. Copy a preset folder

Start from the style that is closest to what you want. Minimal uses `oklch` colors. Material-style uses
`materialTones`.

```sh
cp -R packages/presets/src/minimal packages/presets/src/paper
```

The folder has four files:

| File | What it holds |
| --- | --- |
| `index.ts` | The preset: name, seeds, fonts, spacing, radius, shadows, component settings. |
| `semantic.ts` | Which shade each color role uses, for light and dark mode. |
| `typography.ts` | The nine text styles. |
| `variants.ts` | The four ready-made variants. |

## 2. Rename it

In `packages/presets/src/paper/index.ts`, change the export name, `id`, `name`, `description` and
`disclaimer`:

```ts
export const paper: Preset = {
  id: 'paper',
  name: 'Paper-style',
  version: 1,
  description: 'Warm off-white surfaces and serif headings.',
  disclaimer: 'An original style made for this project. It is not based on any company’s design.',
  colorMethod: 'oklch',
  // ...
```

- `id` is lower case and unique. It is saved in designs and share links, so do not change it later.
- `version` is saved in designs. Raise it when you change a style in a way that changes old designs.

### Naming

Name the style **"X-style"**, for example "Paper-style". Never use another company's brand name on its
own as a style name. If the style follows a public design system, say so in the `disclaimer` (see
[Disclaimers and licenses](#disclaimers-and-licenses)).

## 3. Choose the colors

Two settings decide the palettes: `colorMethod` and `seeds`.

### colorMethod

| `colorMethod` | Step names you can use | How the shades are made |
| --- | --- | --- |
| `oklch` | `0`, `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`, `950`, `1000` | Evenly spaced lightness in OKLCH. `0` is white and `1000` is black. The exact seed color replaces the nearest step when that keeps the order. |
| `materialTones` | `0`, `4`, `6`, `10`, `12`, `17`, `20`, `22`, `24`, `30`, `40`, `50`, `60`, `70`, `80`, `87`, `90`, `92`, `94`, `95`, `96`, `98`, `99`, `100` | Material tonal palettes. `0` is black and `100` is white. The seed keeps its hue and chroma but usually does not appear as a shade. |

A step name must be written exactly as in the table, as a string of digits. `ref('neutral', 650)` is
not valid.

### seeds

There are seven palettes: `brand`, `secondary`, `neutral`, `danger`, `warning`, `success`, `info`. Each
needs a seed in `seeds`:

- A **fixed color**: a six-digit lower-case hex such as `'#9a3412'`. Short hex values are rejected.
- **`fromBrand`**: the color is worked out from the brand color, so it follows the user's choice.
  `chromaScale` multiplies the brand's chroma (use less than 1 for calmer colors) and `hueShift`
  turns the hue in degrees.

```ts
seeds: {
  brand: '#9a3412',
  secondary: { fromBrand: { chromaScale: 0.4, hueShift: 0 } },
  neutral: { fromBrand: { chromaScale: 0.05, hueShift: 0 } },
  danger: '#dc2626',
  // ...
},
```

`brand` must be a fixed hex. With `chromaScale: 0.05` on `neutral`, a warm brand gives warm grays, which
is what makes Paper-style look like paper.

### The role tables

`semantic.ts` lists every color role (`background`, `text`, `primary`, `onPrimary` and so on) for both
`light` and `dark`. Each role points at one shade with `ref(palette, step)`. All 37 roles must be present
in both modes. Start from the copied file and change only what you need.

## 4. Choose fonts

Set the two families in `fonts`:

```ts
fonts: { heading: 'Lora', body: 'Source Sans 3' },
```

Use fonts from **Google Fonts only**. The web preview loads fonts from Google Fonts, and Figma has
Google Fonts available. Write the family name exactly as Google Fonts spells it. Do not add font files
to the repository. A family Figma does not have is replaced by Inter, and the plugin warns the user.

Use the weights in `typography.ts` that the family really has. If a weight is missing, Figma uses the
nearest one and warns.

## 5. Write the four variants

`variants.ts` must hold exactly four variants. The first has the id `default` in the existing styles, a
plain name and **empty `changes`**. The other three each set `headingFont`, `corners`, `density` and
`shadows`, and usually a `brand` color, so variants differ in more than color.

```ts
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
```

Allowed values:

| Setting | Values |
| --- | --- |
| `corners` | `square`, `small`, `medium`, `large`, `pill` |
| `density` | `compact`, `default`, `comfortable` |
| `shadows` | `none`, `subtle`, `strong` |
| `colors` | Any palette name above, with a six-digit hex. |

Ids and names must be unique within the style, and each variant must differ in fonts, corners, density
or shadows from the others.

A full file for Paper-style is in the steps below. Replace `variants.ts` with it:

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

## 6. Register it

In `packages/presets/src/index.ts`, import the preset and add it to `PRESETS`. The order is the order in
the gallery.

```ts
import { material } from './material';
import { minimal } from './minimal';
import { paper } from './paper';

export const PRESETS: readonly Preset[] = [minimal, material, paper];
```

## 7. Run the tests

```sh
pnpm --filter @dsg/presets test
```

You should see `60 passed` (41 before, plus 19 for the new style). The tests check, for every style and
variant:

- There are four variants, with unique ids and names, and the first has no changes.
- Every semantic role exists in both modes and points at a step the palette really has.
- Steps are valid for the `colorMethod`.
- Every palette has a seed, and component settings point at real spacing, radius and shadow names.
- The generated design passes the schema.
- **Contrast**: no failing pair, in light and dark, **without** the automatic fix. The shades you chose
  must already be readable.

### Reading a failure

A step that does not exist:

```
Error: Preset color "textMuted" (light) points at neutral.650, which does not exist
```

Use a step from the table in step 3.

A contrast failure lists the pair and its ratio, for example `foreground: "textMuted"` with
`ratio: 1.63`. Text needs 4.5 and borders and focus rings need 3. Point the role at a darker shade in
light mode or a lighter shade in dark mode, or change the seed or variant color. Do not rely on the
user turning on the contrast fix.

## 8. Run all checks and look at it

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm dev
```

`pnpm format` fixes layout the linter would reject. When you open the web app, Paper-style is in the
gallery. Open each variant and look at the Components and Foundations tabs in light and dark.

## Disclaimers and licenses

- Every style has a `disclaimer`. It is shown in the web app and written on the Figma Cover page.
- A style you made yourself says that it is original, as Minimal does.
- A style that follows a public design system must say so, name the owner and say it is not affiliated
  with or endorsed by them. Material-style does this: "Inspired by Material Design. Not affiliated with
  or endorsed by Google."
- Use only values that are published for anyone to use, such as sizes and role names in public
  guidelines. Do not copy logos, trademarks, icons, illustrations or font files.
- Add the style to [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) with the public material it is
  based on. If you add a package, add its license there too.
- Only open a pull request for a style you have the right to share under the project's MIT license.
