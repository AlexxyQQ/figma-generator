# Architecture

## Data flow

```
 style (Preset)  +  your changes (DesignDocument)
                 |
                 v
            generate()          <- the only place where choices become a design
                 |
                 v
           DesignSystem         <- plain data: palettes, roles, type, spacing, ...
          /        |         \
   web preview   CSS export   Figma export --> Figma plugin
```

- A **Preset** (`packages/presets`) is one style: seeds, role-to-shade tables, fonts, type scale,
  spacing, radius, shadows, component settings and four variants. It is plain data.
- A **DesignDocument** (`packages/core/src/schema/document.ts`) is what the user chose: the style, the
  variant and a few changes (colors, fonts, corners, density, shadows, contrast fix).
- `generate(preset, document)` in `packages/core/src/generate` returns a **DesignSystem**. It does not
  change its inputs, and the same inputs always give the same result.

## The one rule

**Everything reads only the output of `generate()`.**

The web preview, the CSS export, the Figma export and the Figma plugin never look at the preset or the
user's changes. They only get a `DesignSystem`. This means:

- The preview and Figma cannot disagree about a value, because they read the same object.
- Adding a style needs no change to the preview, the exporters or the plugin.
- The plugin can run from a pasted file, without any of the app's code around it.

If you need a new value in Figma or the preview, add it to the `DesignSystem` schema and have
`generate()` fill it. Do not reach back into the preset.

## What is saved and what is generated

| Saved or shared | Generated each time |
| --- | --- |
| A `DesignDocument`: name, style id, variant id, style version, and your changes. | The `DesignSystem`: every shade, role, text style and size. |

The browser saves only the document (in local storage), and a share link holds only the document. The
generated result is never saved, so improving a style improves old designs too. The document records
`presetVersion` so a future version of a style can tell what it was made from.

The document has a strict schema (`designDocumentSchema`). Unknown fields are rejected, and every color
must be a six-digit hex value. Exports for Figma are the generated `DesignSystem` wrapped in
`{ format, formatVersion, designSystem }` (`packages/exporters/src/figma-payload.ts`).

## Why the Figma main bundle must not include Zod

A Figma plugin has two parts:

- **Main code** (`apps/figma-plugin/src/main.ts`) runs in Figma's sandbox. It can use the Figma API but
  has no browser. Keep it small and plain. The build targets ES2017 and rewrites newer syntax.
- **UI** (`apps/figma-plugin/src/ui`) runs in an iframe. It can use the browser and Zod.

The UI reads and checks the pasted text with `parseFigmaPayload` (this uses Zod). It then sends the
already checked `DesignSystem` to the main code. The main code trusts it and imports only **types** from
`@dsg/core`, which are removed at build time. Check this after changing imports:

```sh
pnpm --filter @dsg/figma-plugin build
grep -c -i zod apps/figma-plugin/dist/main.js   # prints 0
```

Importing a value from `@dsg/core` in main code would pull Zod and the color libraries into
`dist/main.js`. Do not do that. Import values from
`@dsg/core/component-looks` or `@dsg/core/kebab-case` instead.

## How `component-looks.ts` keeps web and Figma the same

`packages/core/src/component-looks.ts` is a set of tables. For each component, style and state it names
the semantic role used for the fill, the text and the border. For example, a primary button in the
hover state uses fill `primaryHover` and text `onPrimary`.

The web preview and the plugin builders both read these tables. Neither writes its own colors. The file
has no imports that run code, so it can go into the Figma main bundle (it is exposed as
`@dsg/core/component-looks` in `packages/core/package.json`). To change how a component looks, change
the table once, and both sides follow.

## How contrast fixing works

Code is in `packages/core/src/contrast`.

- `pairs.ts` lists the checked pairs, for example `text` on every surface, `onPrimary` on `primary`.
  Text needs a ratio of 4.5 and borders and focus rings need 3 (WCAG 2 AA).
- `checkContrast(designSystem)` returns one result per pair, in light and dark mode. The web app uses it
  to show problems. The preset tests use it to require that every style and variant passes without any
  fixing.
- `fixContrast(palettes, semantic)` runs only when the user turns on the fix. It never changes the
  palettes. It only moves the shade that a role points to:
  1. For each failing pair, it tries shades of the same palette, nearest first, then the neutral
     palette's lightest and darkest shade.
  2. If no foreground works, it moves the backgrounds as little as possible instead.
  3. It runs the foreground pass once more, because moving a background can change what other text on
     it needs.
- For styles that use `oklch`, the exact brand color replaces the nearest shade of the brand palette
  when that keeps the shades in order. `generate()` then points `primary` at that shade and picks a
  readable hover shade and text color (`packages/core/src/generate/brand-color.ts`). Material tones are
  different: the brand color is not expected to appear as a tone, so this step is skipped.
