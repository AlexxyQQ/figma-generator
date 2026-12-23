# Contributing

Thanks for helping. This guide is short on purpose.

## Set up

You need Node.js 22.12 or newer (development and CI use the version in `.node-version`) and pnpm 12.30.1.

```sh
pnpm install
pnpm dev
```

## Checks to run before a pull request

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm format` fixes most lint problems. CI runs the same four checks on every pull request.

If you changed the Figma plugin, also read [docs/figma-plugin.md](docs/figma-plugin.md) and test in real
Figma if you can. Say in the pull request whether you did.

## Code rules

- TypeScript with strict settings. No `any`.
- Biome sets the formatting. Run `pnpm format` and do not argue with it.
- Everything reads only the output of `generate()`. Do not read a preset or the user's changes from the
  preview, an exporter or the plugin. See [docs/architecture.md](docs/architecture.md).
- Do not import values from `@dsg/core` in the plugin's main code. Types only, plus
  `@dsg/core/component-looks` and `@dsg/core/kebab-case`. That keeps Zod out of `dist/main.js`.
- A style is data. Adding one must not need a change to the engine, the web app or the plugin.
- Add a test for behavior you add or change. The plugin tests use a simulated Figma in
  `apps/figma-plugin/src/testing`.
- Comment only what the code cannot say: a reason, a limit or a surprise. Do not repeat the name.
- Write plain, short sentences in code comments, messages and docs. Messages shown to users must make
  sense to a designer.
- Do not add a dependency without saying why. Add its license to
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Propose a style

1. Open an issue first. Say what the style is, what public material it follows (if any), and what fonts
   it uses.
2. Follow [docs/add-a-style.md](docs/add-a-style.md).
3. Check the rules there: the name ends in "-style", there is a disclaimer, fonts are on Google Fonts,
   the contrast tests pass, and you have the right to share the work under the MIT license.
4. Add the style to [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

By contributing, you agree that your work is released under the [MIT license](LICENSE).
