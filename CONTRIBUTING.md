# Contributing

Thanks for helping. This guide is short on purpose.

## Set up

You need Node.js 22.12 or newer (development and CI use the version in `.node-version`) and pnpm 12.30.1.

```sh
pnpm install
pnpm dev
```

`pnpm dev` starts the web app and prints its address, usually <http://localhost:5173>.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the web app. |
| `pnpm lint` | Checks code style with Biome. |
| `pnpm format` | Fixes code style. |
| `pnpm typecheck` | Checks types in every package. |
| `pnpm test` | Runs the unit tests of every package. |
| `pnpm build` | Builds the web app and the Figma plugin. |
| `pnpm e2e` | Builds the web app and tests it in a real browser. |
| `pnpm exports:html`, `pnpm exports:react`, `pnpm exports:flutter` | Builds the exports as real projects. |
| `pnpm --filter @dsg/<name> test` | Runs the tests of one package: `core`, `presets`, `ui`, `exporters`, `web`, `figma-plugin`. |

Before a pull request, run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`. CI runs these and
`pnpm e2e` on every pull request.

## Where to change what

| I want to | Look in |
| --- | --- |
| Add or change a style | `packages/presets/src/<style>`. See [docs/add-a-style.md](docs/add-a-style.md). |
| Change what `generate()` makes, or the data shapes | `packages/core/src/generate`, `packages/core/src/schema`. |
| Change how a component looks in the preview and in HTML or React | `packages/ui/src/<Component>`. |
| Change which colors a component uses | `packages/core/src/component-looks.ts`, or `looks` in one style. |
| Change an export | `packages/exporters/src/code/<target>`. |
| Change the controls, preview or export dialog | `apps/web/src/features`. |
| Change what the Figma plugin builds | `apps/figma-plugin/src/builders`. See [docs/figma-plugin.md](docs/figma-plugin.md). |
| Understand how the parts fit | [docs/architecture.md](docs/architecture.md). |

## Tests

Run the tests of the package you changed, then the checks above.

- **Core, presets, exporters, ui, web:** Vitest. Add a test for behavior you add or change, including
  edge cases. Do not write tests that only repeat the code.
- **Presets:** a new style must pass the shared preset tests, including contrast without the automatic
  fix.
- **Exports:** the unit tests check the files. `pnpm exports:html` and `pnpm exports:react` also build
  them as real projects and need network access for `npm install`. `pnpm exports:react` also needs
  Chromium (`pnpm --filter @dsg/e2e exec playwright install chromium`). `pnpm exports:flutter` needs
  the Flutter SDK. Run the one that matches your change.
- **Figma plugin:** its tests use a simulated Figma in `apps/figma-plugin/src/testing`. The plugin has not
  been run in real Figma yet. If you changed it, test in real Figma if you can with the checklist in
  [docs/figma-plugin.md](docs/figma-plugin.md), and say in the pull request whether you did.
- **Browser tests:** `pnpm e2e` uses Playwright. The first time, run
  `pnpm --filter @dsg/e2e exec playwright install chromium`. It builds the web app and serves it on port
  4318, not 5173. It saves screenshots in `e2e/screenshots`, which is not committed.

## Code rules

- TypeScript with strict settings. No `any`.
- Biome sets the formatting. Run `pnpm format` and do not argue with it.
- Everything reads only the output of `generate()`. Do not read a preset or the user's changes from the
  preview, an exporter or the plugin. See [docs/architecture.md](docs/architecture.md).
- Do not import values from the main entry of `@dsg/core` in the plugin's main code. Types only, plus
  `@dsg/core/component-looks`, `@dsg/core/kebab-case` and `@dsg/core/tokens`. That keeps Zod out of
  `dist/main.js`.
- Do not import `@dsg/exporters/code` from the exporters' main entry. A test checks it.
- A style is data. Adding one must not need a change to the engine, the web app or the plugin.
- A name, font or id can come from a share link. Write it into generated code only through the helpers in
  `packages/exporters/src/code/safe-names.ts` and `safe-text.ts`.
- Comment only what the code cannot say: a reason, a limit or a surprise. Do not repeat the name.
- Write plain, short sentences in code comments, messages and docs. Messages shown to users must make
  sense to a designer.
- Do not add a dependency without saying why. Add its license to
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

### Do not commit generated files

Do not commit `dist/`, build output, `e2e/screenshots`, the files `pnpm exports:*` write, or a copy of the
exports. The web app and the plugin download are built by CI. `docs/images` holds the two README pictures
and nothing else. If you retake them, keep each below about 400 kB.

### Trademarks

Style names end in "-style" (Material-style, Carbon-style). Do not use a company's name on its own as a
style name or in the interface, do not copy logos, icons or font files, and keep the "not affiliated"
disclaimer on every style that follows a public design system.

### Accessibility

- Every control works with a keyboard and has a name a screen reader can read.
- Text, borders and focus rings in every style pass WCAG 2 AA contrast without the fix. The preset tests
  check this.
- The web app must work at 375px wide.

## Propose a style

1. Open an issue first. Say what the style is, what public material it follows (if any), and what fonts
   it uses.
2. Follow [docs/add-a-style.md](docs/add-a-style.md).
3. Check the rules there: the name ends in "-style", there is a disclaimer, fonts are on Google Fonts,
   the tests pass, and you have the right to share the work under the MIT license.
4. Add the style to [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

By contributing, you agree that your work is released under the [MIT license](LICENSE).
