# Architecture

## Data flow

```
 style (Preset)  +  your changes (DesignDocument)
                 |
                 v
            generate()          <- the only place where choices become a design
                 |
                 v
           DesignSystem         <- plain data: palettes, roles, scales, grid, looks, ...
        /        |          \
  web preview   code exports   Figma payload --> Figma plugin
  (@dsg/ui)     (@dsg/exporters/code)
```

- A **Preset** (`packages/presets`) is one style. It is plain data: colors, fonts, type scale, spacing,
  radius, grid, shadows, motion, component settings and four variants.
  [Add a style](add-a-style.md) describes it.
- A **DesignDocument** (`packages/core/src/schema/document.ts`) is what the user chose: the style, the
  variant and a set of changes (colors, fonts, typography, spacing, layout, corners, density, shadows,
  contrast fix).
- `generate(preset, document)` in `packages/core/src/generate` returns a **DesignSystem**. It does not
  change its inputs, and the same inputs always give the same result. The result is a deep copy, so it
  shares no object with the preset.

Order of precedence for a setting, weakest first: the style, the variant, the user's global setting,
a single override (for example one text style). Overrides are merged per id and then per field, so
changing one field keeps the variant's other fields (`generate/changes.ts`).

## The one rule

**Everything reads only the output of `generate()`.**

The preview, every export and the Figma plugin never look at the preset or the user's changes. They only
get a `DesignSystem`. This means:

- The preview and the exports cannot disagree about a value.
- Adding a style needs no change to the preview, the exporters or the plugin.
- The plugin can run from a pasted file, without any of the app's code around it.

If you need a new value in an export or the preview, add it to the `DesignSystem` schema, fill it in
`generate()` and read it from there. Do not reach back into the preset.

## Packages

| Package | Holds | May import |
| --- | --- | --- |
| `@dsg/core` | Schemas, `generate()`, color, contrast, the document transfer (share links). | Only third-party libraries (`zod`, `culori`, `@material/material-color-utilities`). |
| `@dsg/presets` | The styles. | `@dsg/core`. |
| `@dsg/ui` | The React components, their CSS and `componentVariables()`. | `@dsg/core`, React. |
| `@dsg/exporters` | CSS and the Figma payload (main entry). | `@dsg/core`. |
| `@dsg/exporters/code` | HTML, React, Flutter, CSS, Tailwind and token files, and the zip. | `@dsg/core`, `@dsg/ui`, `fflate`, and the main entry. |
| `@dsg/figma-plugin` | The plugin: main code and its window. | `@dsg/core` types, three small core entries, `@dsg/exporters` (main entry, window only). |
| `@dsg/web` | The web app. | Everything above. |
| `@dsg/e2e` | Builds the exports in real projects and drives the web app in a browser. | Built output only. |

Dependencies point one way. `core` imports nothing from the rest, and the style folders never import
from the app.

### Entries that keep the Figma sandbox small

The plugin has two parts:

- **Main code** (`apps/figma-plugin/src/main.ts`) runs in Figma's sandbox. It can use the Figma API but
  has no browser. The build targets ES2017 and rewrites newer syntax.
- **Window** (`apps/figma-plugin/src/ui`) runs in an iframe and can use the browser. It checks the
  pasted text with `parseFigmaPayload`, which uses Zod, and sends the checked `DesignSystem` to the main
  code.

The main code trusts what it gets. It imports only types from `@dsg/core`, plus these entries that have
no code dependencies (`packages/core/package.json`):

| Entry | What |
| --- | --- |
| `@dsg/core/component-looks` | The default look table and the lists of component states. |
| `@dsg/core/kebab-case` | `toKebabCase`. |
| `@dsg/core/tokens` | `typeStyleFor`, `spacingFor`, `radiusFor` and the role lists. Types are its only imports. |

Importing a value from the main entry of `@dsg/core` in main code would pull Zod and the color
libraries into `dist/main.js`. Check after changing imports:

```sh
pnpm --filter @dsg/figma-plugin build
grep -c -i zod apps/figma-plugin/dist/main.js   # prints 0
```

The window imports `@dsg/exporters` for the payload, so `zod`, `culori` and the Material color utilities
are in `dist/ui.html`. That is fine there.

### The exporters' two entries

The plugin window bundles the main entry of `@dsg/exporters`. The code exports (templates, Dart files,
the zip library) are behind a second entry, `@dsg/exporters/code`, so they never reach the plugin. The
main entry must never import from `code/`, `fflate` or a Node module. `packages/exporters/src/boundary.test.ts`
checks that.

## Roles and each style's own scale

Components never ask for a size by number. They ask for a **role**:

- text roles: `display`, `headingLg`, `headingMd`, `headingSm`, `bodyLg`, `bodyMd`, `bodySm`, `label`,
  `caption`;
- spacing roles: `2xs` to `3xl`;
- radius roles: `none`, `sm`, `md`, `lg`, `full`.

Each style has its own **scale** under the roles: any number of steps with its own ids and labels
(Material-style has 15 text styles, Carbon-style has `heading07` and `body02`). A table maps each role to
one step. The helpers in `packages/core/src/tokens.ts` (`typeStyleFor`, `spacingFor`, `radiusFor`) read a
role. Scales are arrays, not objects, because JavaScript reorders keys that look like whole numbers.

The schema checks that every role points at a step that exists, so no consumer has to handle a gap.

Palettes work the same way: step names depend on the style (`50` to `950`, Material tones, Carbon's `10`
to `100`), and the 37 semantic roles point at one step each, per mode.

## What is saved and what is generated

| Saved or shared | Generated each time |
| --- | --- |
| A `DesignDocument`: name, style id, variant id, style version and the user's changes. | The `DesignSystem`: every shade, role, scale and grid. |

The browser saves only the document (local storage), and a share link holds only the document, encoded
as base64url JSON. The generated result is never saved, so improving a style improves old designs too.

The document has a strict schema (`designDocumentSchema`): unknown fields are rejected, and every color
must be a six-digit hex value. The Figma export wraps the generated `DesignSystem` in
`{ format, formatVersion, designSystem }` (`packages/exporters/src/figma-payload.ts`). The plugin asks
people to export again when `formatVersion` differs.

### Document versions

`DOCUMENT_VERSION` is in `packages/core/src/schema/document.ts`. Every saved design and share link ever
made carries a `schemaVersion`. `decodeDocument` and the browser's storage run the data through
`migrateDocument` (`packages/core/src/schema/migrate.ts`) before the schema check. Each entry in its
`STEPS` table turns version *n* into version *n* + 1. Data it does not recognize is returned unchanged
and then fails the schema, which the app shows as a damaged link.

Version 2 only added optional fields, so its step just changes the number. The fixture file
`packages/core/src/transfer/fixtures/v1-links.json` holds real version 1 links, and a test requires that
they still open.

**To make version 3:**

1. Add the new version's fields or renames to `designDocumentSchema` and raise `DOCUMENT_VERSION` to 3.
2. Add `2: (document) => ({ ...document, schemaVersion: 3, /* the change */ })` to `STEPS`.
3. Add real links made with version 2 to the fixtures (keep the version 1 ones) and extend the test.
4. Never remove an old step. A link made two years ago must still open.
5. Change a field's meaning only by a step that rewrites old values, never silently.

Raise a preset's own `version` when a change to the style would alter old designs. It is saved in
documents but nothing reads it yet.

## One source for web components

`packages/ui` holds the five web components (Badge, Button, Card, Checkbox, Input). Each is a small React
component with its own CSS that reads only CSS variables: the generated tokens (`--color-*`,
`--space-*`, `--text-*`, `--shadow-*`) and the component variables from `componentVariables(designSystem)`.

Three things use the same files:

- The **preview** renders the components inside the web app and writes the variables onto the frame.
- The **React export** copies the source of each component and its CSS.
- The **HTML export** uses the same class names (`ds-button ds-button--primary`) and the same CSS
  (`components.css`).

`packages/exporters/src/code/ui-sources.ts` reads those files as text, so there is one place to fix a
component. The Flutter widgets and the Figma components are written separately, but they read the same
`designSystem.looks` and `designSystem.components`.

### Component looks

`packages/core/src/component-looks.ts` is the default table. For each component, style and state it names
the semantic role used for the fill, the text and the border. A style can change parts of it (`looks` in
the preset). `generate()` merges the two into `designSystem.looks`. Consumers read that, not the default
table, so a style can change how a component is built, for example an outline button that fills on hover.

## Contrast

Code is in `packages/core/src/contrast`.

- `pairs.ts` lists the checked pairs, for example `text` on every surface, `onPrimary` on `primary`. Text
  needs a ratio of 4.5 and borders and focus rings need 3 (WCAG 2 AA).
- `checkContrast(designSystem)` returns one result per pair, in light and dark mode. The web app shows
  problems with it. The preset tests require that every style and variant passes without any fixing.
- `fixContrast(palettes, semantic)` runs only when the user turns it on, or for the site theme. It never
  changes the palettes. It moves the shade that a role points to: first the foreground, then, if that
  is not enough, the backgrounds as little as possible, then the foreground once more.
- For styles with `oklch` or recolored `fixed` palettes, the exact brand color replaces the nearest
  shade of the brand palette when that keeps the shades in order (`generate/brand-color.ts`). Material
  tones skip this.

## The site theme

By default the editor itself takes on the current design through `--ui-*` variables
(`apps/web/src/features/site-theme`). The variables always come from a copy of the design with
`fixContrast` on, so a bad brand color cannot make the controls unreadable. Type size, spacing and
density are never applied to the site. The top bar switch **Match my design / Neutral** turns it off, and
the choice is remembered.

## Text from share links is hostile

A share link is a file that anyone can write. Names, fonts and step ids in it reach generated code, so:

- The schema limits lengths and shapes (a font name is 1 to 100 characters, colors are six-digit hex),
  and overrides are read only from their own entries, so `__proto__` or `constructor` as an id does
  nothing (`ownOverride`).
- The web app asks Google Fonts only for names that look like plain family names (`isFontName`), and
  builds the URL with `URL`, never by joining strings.
- Code exports write every name and string through the helpers in
  `packages/exporters/src/code/safe-names.ts` and `safe-text.ts`. They give a valid, unique identifier
  per language (JavaScript, Dart, CSS, npm and pub package names, file names) and escape text for
  HTML, JSX, CSS strings, Dart strings, YAML and Markdown. Tests use quotes, `$`, `</script>`, emoji and
  reserved words.
- Never put a name into output with a template string alone. Use a helper, and add a test with hostile
  text.
- Generated CSS that the site reads uses the font stacks already made safe by the CSS exporter.

## How to add an export target

1. Make a folder in `packages/exporters/src/code/<id>/` with an `index.ts` that exports an
   `ExportTarget` (`code/target.ts`): an `id`, a `label`, `defaultOptions` and
   `build(designSystem, options)` that returns files (`{ path, content }`, relative, forward slashes).
2. Add the id to the `id` union in `target.ts`.
3. Register it in `code/targets.ts` with one more `register(...)` line, in the order the dialog shows.
4. Write names and text through `safe-names.ts` and `safe-text.ts`. End the files with `readmeFor(...)`
   so the export carries a README with the style's disclaimer.
5. Add text for the dialog in `apps/web/src/features/export/targetInfo.ts`. Options that have a control
   there are `fontUnit`, `include`, `googleFonts` and `materialImport`. Another option needs a control
   added to that file.
6. Test it: `packages/exporters/src/code/targets.test.ts` runs every registered target. Add a test with
   hostile names. If the output is code, add a check in `e2e/exports` that builds or analyzes a real
   project.
7. Do not import from `code/` in the exporters' main entry. Run `pnpm --filter @dsg/exporters test`.
