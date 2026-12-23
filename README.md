<div align="center">

<img src="apps/web/src/assets/icon.svg" width="96" height="96" alt="Design System Generator icon">

# Design System Generator

**Pick a style, make it yours, and build it in Figma as a complete design system.**

Free and open source. No account needed.

**[Open the web app](https://alexxyqq.github.io/figma-generator/)**

[Quick start](#quick-start) · [Use it in Figma](#use-it-in-figma) · [Styles](#styles) · [Contributing](#contributing)

</div>

![The editor, with the controls on the left and a live preview of the components on the right](docs/images/editor.png)

Starting a Figma project usually means building the same colors, text styles and buttons again. This
tool does that part for you. You choose a style in a web app and adjust it with a live preview. A Figma
plugin then builds the variables, styles, pages and components in your file.

> [!NOTE]
> **This is a beta.** The Figma plugin passes automated tests against a simulated Figma, but it has not
> been run in real Figma yet, and it is not in the Figma Community. You add it to Figma by hand.

## Features

- **Ready-made styles.** Each style comes with four variants, so you never start from a blank page.
- **Live preview.** See components, foundations and an example app in light mode, dark mode or both.
- **Readable colors.** Text, border and focus colors are checked against WCAG 2 AA. One click fixes
  problems.
- **Undo, redo and reset.** Reset one setting or all of them.
- **Share links.** The whole design is stored in the link itself.
- **Two exports.** Figma (through the plugin) and CSS custom properties.
- **Safe to run again.** The plugin updates what it made before and leaves your own layers alone.

## Quick start

Open the [web app](https://alexxyqq.github.io/figma-generator/). There is nothing to install.

1. Choose a style and a variant.
2. Change it until it fits.
3. Choose **Export**, then **Copy for Figma** or **Download file**.
4. Build it with the plugin, as shown in [Use it in Figma](#use-it-in-figma).

![The gallery, where every style is shown with its four variants](docs/images/gallery.png)

### What you can change

| Setting | Options |
| --- | --- |
| Brand color | Any six-digit hex color. The matching shades are made for you. |
| Heading and body font | A short list of popular fonts, or any Google Fonts name. |
| Corners | Square, small, medium, large or pill. |
| Density | Compact, default or roomy. |
| Shadows | None, subtle or strong. |

## Use it in Figma

You need the Figma desktop app, because plugins that are not published only load there.

1. Download [figma-plugin.zip](https://alexxyqq.github.io/figma-generator/figma-plugin.zip) and unzip
   it. Keep the folder, because Figma reads the plugin from it.
2. In a Figma design file, choose **Plugins → Development → Import plugin from manifest…** and select
   `manifest.json` in that folder.
3. Run **Plugins → Development → Design System Generator**.
4. Paste the text you copied, or choose the file you downloaded, then choose **Create design system**.

### What it creates

| In Figma | Contents |
| --- | --- |
| Variables | `Primitives` (every shade), `Semantic` (color roles with Light and Dark modes) and `Layout` (spacing, radius and sizes). |
| Text styles | Display, Heading, Body, Label and Caption. |
| Effect styles | Small, medium and large shadows, when the design uses shadows. |
| Pages | Cover, Foundations and Components. |
| Components | Button, Input, Checkbox, Card and Badge, all linked to the variables. |

Some Figma plans limit pages or variable modes. The plugin adapts and tells you what it did. See the
[plugin guide](docs/figma-plugin.md) for this, for what a second run does, and for the test checklist.

## Styles

| Style | About | Variants |
| --- | --- | --- |
| Minimal | An original style made for this project. | Default, Ocean, Forest, Sunset |
| Material-style | Follows the public Material 3 guidelines. | Default, Ocean, Forest, Sunset |

Styles based on Ant Design, GitHub Primer, IBM Carbon and Apple's Cupertino look are planned next.

A style is plain data in its own folder, so you can add one without changing the rest of the code. The
[style guide](docs/add-a-style.md) takes you through it.

## How it works

```
style + your changes  →  generate()  →  design system  →  live preview
                                                       →  CSS
                                                       →  Figma plugin
```

Everything on the right reads the same generated result, so the preview and Figma use the same values.
[Architecture](docs/architecture.md) explains the details.

```
apps/
  web/            The web app (React, Vite)
  figma-plugin/   The Figma plugin
packages/
  core/           Turns a style and your changes into a design system
  presets/        The styles, one folder each
  exporters/      Figma and CSS output
docs/             Guides
```

## Development

You need [Node.js](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io/installation) 12.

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
| `pnpm test` | Runs all tests |
| `pnpm typecheck` | Checks types |
| `pnpm lint` | Checks code style |
| `pnpm format` | Fixes code style |

To load your own build of the plugin, run `pnpm build` and choose `apps/figma-plugin/manifest.json` in
Figma.

GitHub Actions runs the same checks on every pull request. When a change reaches `main` and passes, it
publishes the web app and the plugin download to GitHub Pages.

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

This project is not affiliated with or endorsed by Figma, Google or any other company named here.
Product names are trademarks of their owners.
