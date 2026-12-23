<div align="center">

<img src="apps/web/src/assets/icon.svg" width="96" height="96" alt="Design System Generator icon">

# Design System Generator

**Pick a style, make it yours, and take it to Figma or code as a complete design system.**

Free and open source. No account needed.

**[Open the web app](https://alexxyqq.github.io/figma-generator/)**

[Quick start](#quick-start) · [Styles](#styles) · [Exports](#exports) · [Limits](#limits) · [Contributing](#contributing)

</div>

![The editor, with the controls on the left and a live preview of the components on the right](docs/images/editor.png)

Starting a project usually means building the same colors, text styles and buttons again. This tool does
that part. You choose a style in a web app and change it with a live preview. Then you export it: a Figma
plugin builds the variables, styles, pages and components in your file, or you download code for the web
or Flutter.

> [!NOTE]
> **This is a beta.** The Figma plugin passes automated tests against a simulated Figma, but it has not
> been run in real Figma yet, and it is not in the Figma Community. You add it to Figma by hand.

## Styles

![The gallery, where every style is shown with its four variants](docs/images/gallery.png)

| Style | About |
| --- | --- |
| Minimal | An original style made for this project. |
| Material-style | Follows the public Material 3 guidelines. |
| Carbon-style | Uses published values of the open-source Carbon design system. Square, dense, 16 columns. |
| Cupertino-style | Follows Apple's public iOS guidelines for text sizes and controls. Phone first, set in Inter. |

Each style has four variants, so you never start from a blank page. A style is plain data in its own
folder, so you can add one without changing the rest of the code. The
[style guide](docs/add-a-style.md) takes you through it.

## What you can change

- **Color.** All 7 palettes (brand, secondary, neutral, danger, warning, success, info), with light and
  dark mode.
- **Typography.** Fonts for headings, body and code, base size, size ratio, weights, line height, and
  single text styles.
- **Spacing.** The base unit, density, and single steps.
- **Layout.** Columns, gutter, margin and maximum width for every breakpoint.
- **Corners.** Square, small, medium, large or pill, and single radius steps.
- **Shadows.** None, subtle or strong.

The preview shows components, foundations and an example app in light mode, dark mode or both, with an
optional grid overlay. Text, border and focus colors are checked against WCAG 2 AA, and one click fixes
problems. You can undo, redo and reset one setting or all of them. The whole design is in the share link.
The editor itself can take on your design, or stay neutral.

## Exports

Choose **Export** in the web app. Every code export has a file list, **Copy file** and **Download .zip**,
and a `README.md` inside with steps and the style's disclaimer.

| Export | What you get |
| --- | --- |
| Figma | Variables, text, grid and effect styles, pages and components, built by the plugin (see below). |
| HTML and CSS | A documentation page, `tokens.css` and `components.css`. Opens by double-click. |
| React | A TypeScript package with the five components, tokens as constants, and a `useBreakpoint` hook. React is its only dependency. |
| Flutter | A package with tokens, a Material theme with extensions, five widgets, a grid widget, an example app and tests. |
| CSS | One stylesheet of custom properties for colors (light and dark), type, spacing, corners, shadows, motion and the grid. |
| Tailwind CSS v4 | One `theme.css` with the same values as theme variables. |
| Design tokens | Two files in the [DTCG](https://www.designtokens.org/TR/2025.10/) format, one per color mode. Figma can import them as variables. |

For HTML, React and Flutter you can choose tokens only, with no components.

## Quick start

**To design:** open the [web app](https://alexxyqq.github.io/figma-generator/).

1. Choose a style and a variant.
2. Change it until it fits.
3. Choose **Export** and pick a target.

**To use it in Figma:** you need the Figma desktop app, because plugins that are not published only load
there.

1. Download [figma-plugin.zip](https://alexxyqq.github.io/figma-generator/figma-plugin.zip) and unzip it.
   Keep the folder, because Figma reads the plugin from it.
2. In a Figma design file, choose **Plugins → Development → Import plugin from manifest…** and select
   `manifest.json` in that folder.
3. In the web app, choose **Export → Figma → Copy for Figma** (or download the file).
4. Run **Plugins → Development → Design System Generator**, paste the text or choose the file, then choose
   **Create design system**.

Running it again updates what it made and leaves your own layers alone. Some Figma plans limit pages or
variable modes, and the plugin adapts and says what it did. The [plugin guide](docs/figma-plugin.md) has
the details and a test checklist.

**To work on the code:** you need [Node.js](https://nodejs.org) 22.12 or newer and
[pnpm](https://pnpm.io/installation) 12.

```sh
git clone https://github.com/AlexxyQQ/figma-generator.git
cd figma-generator
pnpm install
pnpm dev
```

Open the address it prints, usually <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the web app |
| `pnpm build` | Builds the web app and the plugin |
| `pnpm test` | Runs the unit tests |
| `pnpm e2e` | Tests the built web app in a browser |
| `pnpm typecheck` | Checks types |
| `pnpm lint` / `pnpm format` | Checks or fixes code style |

[CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## How it works

```
style + your changes  →  generate()  →  design system  →  live preview
                                                       →  code exports
                                                       →  Figma plugin
```

Everything on the right reads the same generated result, so the preview, the code and Figma use the same
values. [Architecture](docs/architecture.md) explains the details.

```
apps/
  web/            The web app (React, Vite)
  figma-plugin/   The Figma plugin
packages/
  core/           Turns a style and your changes into a design system
  presets/        The styles, one folder each
  ui/             The React components used by the preview and by the HTML and React exports
  exporters/      CSS and Figma output, and (in code/) the other exports
e2e/              Browser tests, and checks that exported projects build
docs/             Guides
```

## Limits

- **Five components for now:** Button, Input, Checkbox, Card and Badge.
- **The Figma plugin is untested in real Figma.** It is tested only against a fake Figma.
- **Compact text sizes** (smaller sizes for phones) are in the preview, Figma, Flutter, CSS and Tailwind
  exports, but not in the design token files.
- **React export types** need `skipLibCheck: true` in the TypeScript settings of the project that uses
  them. The exported project sets it.
- **Fonts are not included.** Previews and the HTML export load Google Fonts. In your own project, install
  the fonts the README of the export names.
- Styles are "-style" versions of public design systems, not copies, and fonts that are not on Google
  Fonts are replaced by a close one.

## Roadmap

- More components: forms, navigation, feedback and data display (about 34 in all).
- Device previews and example screens for phone, tablet and desktop.
- More styles, loaded on demand, such as Primer, Ant Design, Fluent and shadcn/ui.
- Test the plugin in real Figma, then publish it to the Figma Community.
- Save several designs in the browser.

## Privacy

- The web app runs entirely in your browser. Your last design is saved only there.
- The hosted site is on GitHub Pages, so GitHub sees visits like any web host does.
- Anyone with a share link can read the design in it.
- Your browser loads preview fonts from Google Fonts, which is a third party.
- The Figma plugin has no network access.

## Contributing

Bug reports, fixes and new styles are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Licenses of the packages and fonts used here are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is not affiliated with or endorsed by Figma, Google, IBM, Apple or any other company named
here. Product names are trademarks of their owners.
