# Third-party notices

This project is MIT licensed (see [LICENSE](LICENSE)). It uses the packages and fonts below.

The license names and copyright lines come from the `license` field and the license file inside each
package in `node_modules`, as installed from `pnpm-lock.yaml`. They were checked for the versions
listed here. If you update a dependency, check it again.

## Runtime dependencies

These are the packages that end up in the built web app or the built Figma plugin. Development tools
(Vite, Vitest, TypeScript, esbuild, Biome and so on) are not listed because they are not shipped.

| Package | Version | License | Copyright line in its license file | Where it is used |
| --- | --- | --- | --- | --- |
| `react` | 19.3.1 | MIT | Meta Platforms, Inc. and affiliates | Web app |
| `react-dom` | 19.3.1 | MIT | Meta Platforms, Inc. and affiliates | Web app |
| `scheduler` (needed by `react-dom`) | 0.28.0 | MIT | Meta Platforms, Inc. and affiliates | Web app |
| `lucide-react` | 1.96.0 | ISC | 2026 Lucide Icons and Contributors | Web app (icons) |
| `@fontsource-variable/inter` | 5.3.2 | OFL-1.1 | 2016 The Inter Project Authors | Web app (Inter font files) |
| `zod` | 4.6.7 | MIT | 2025 Colin McDonnell | Web app and the plugin's UI. Not in the plugin's main code. |
| `culori` | 4.0.2 | MIT | 2018 Dan Burzo | Web app and the plugin's UI. Color math in `@dsg/core`. |
| `@material/material-color-utilities` | 0.4.0 | Apache-2.0 | Source files say Google LLC. The package author field says "Material Eng". | Web app and the plugin's UI. Material tonal palettes in `@dsg/core`. |

`@dsg/core` is also bundled into the plugin's UI (through `@dsg/exporters`), so the UI contains `zod`,
`culori` and `@material/material-color-utilities`. The plugin's main code contains none of these
packages.

The license text of each package is in its own folder in `node_modules` after `pnpm install`.
The build also writes them all to `licenses.md`, which is published with the web app and the plugin.
The Apache-2.0 license applies to `@material/material-color-utilities`. Its source is at
<https://github.com/material-foundation/material-color-utilities>, which is the repository URL in
its `package.json`. This project does not change its files.

## Fonts

- **Inter** is bundled in the web app through `@fontsource-variable/inter`. Its license is the SIL
  Open Font License 1.1 (`OFL-1.1`). The full text is in the package's `LICENSE` file.
- **Preview fonts** such as Roboto, Lora, Poppins and the other families in the font pickers are not
  part of this repository and are not bundled. When you use one in the web app, your browser asks
  Google Fonts for it. Each family has its own license, shown on its Google Fonts page. This project
  has not copied or checked those licenses.
- **In Figma**, the plugin uses fonts that Figma already has. It does not install or ship fonts.

## Styles and the public material they follow

- **Minimal** is an original style made for this project. It is not based on another company's
  design system.
- **Material-style** follows publicly documented Material 3 guidelines: the role-to-tone table for
  colors, the type scale, shape sizes and elevation. It uses `@material/material-color-utilities`
  to make tonal palettes. It contains no Google logos or trademarks. It is not affiliated with or
  endorsed by Google. Its disclaimer says this, and the plugin writes the disclaimer on the Cover.

"Material Design" and "Figma" are trademarks of their owners. This project is not affiliated with
or endorsed by Google or Figma.
