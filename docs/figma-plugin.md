# Figma plugin

The plugin takes the text exported from the web app and builds the design system in the open Figma
file. Its code is in `apps/figma-plugin`.

**Status:** the plugin is tested against a simulated Figma (`apps/figma-plugin/src/testing`). It has not
been run in real Figma yet and it is not published. Use the checklist at the end of this page and report
what you find.

## Load it for development

You need the Figma desktop app. Plugins loaded from a manifest only work there.

1. Build the plugin from the repository root:

   ```sh
   pnpm --filter @dsg/figma-plugin build
   ```

   This writes `apps/figma-plugin/dist/main.js` (the code that runs in Figma) and
   `apps/figma-plugin/dist/ui.html` (the window, with its script and styles in one file).

2. In Figma, open a design file. Choose **Plugins**, then **Development**, then
   **Import plugin from manifest…**.
3. Select `apps/figma-plugin/manifest.json`.
4. Run **Design System Generator** from **Plugins**, then **Development**.
5. In the web app, choose **Export**, then **Copy for Figma**. Paste the text in the plugin window, or
   choose the downloaded `.figma.json` file. The window shows the name, style and disclaimer it found.
6. Choose **Create design system**.

After you change plugin code, build again and run the plugin again.

The manifest asks for no network access (`"allowedDomains": ["none"]`). The plugin works only on the
text you give it.

### Plugin id

`manifest.json` has no `id` field. That is fine for loading from a manifest during development. Figma
gives a plugin its id when it is published, and that step has not been done. Do not invent an id. When
the plugin is published, add the id Figma gives you to the manifest.

## What a second run does

Running again is safe. It updates the file; it does not make a second copy.

- Every item the plugin makes (variables, collections, styles, pages, frames, components) is tagged with
  a key in Figma's plugin data (`dsg.key`). A second run finds items by that key, not by name. If you
  rename a variable or a component, it is still found.
- Existing items are updated in place and keep their ids. Instances of the components in your own
  designs stay connected, and variable bindings stay.
- Items you made yourself are never touched, because they have no key.
- Text you edited in the generated pages stays. Starting text is only written when a layer is first
  made.
- Variables from an earlier run that are no longer part of the design are **left in place**, and the
  result lists how many. Drawings on the generated pages that are no longer needed are removed, unless
  they contain something you added.
- If a run stops with an error, what was already made stays. Nothing is deleted. Fix the problem and run
  again to finish. The error says which step it stopped in.
- The plugin does not call `figma.commitUndo()`, so a whole run should be one undo step. This has not
  been checked in real Figma.

When a run ends, the result shows how many items were created and refreshed, plus **Good to know** notes
and **Warnings**.

## Plan limits and fallbacks

Some Figma plans limit pages or variable modes. The plugin tries the normal way first and falls back
when Figma refuses.

| Limit | What the plugin does |
| --- | --- |
| Not enough pages | The plugin makes the pages it can. The rest become frames placed side by side on the page you have open, named `Design System / Components` and so on. A note says what went where. |
| One mode per collection | `Semantic` becomes two collections, `Semantic Light` and `Semantic Dark`, with one mode each. Components use the Light colors. A note explains it. |
| A font is not available in Figma | The text style uses Inter instead, and a warning names the font. |
| A font has no style at the requested weight | The nearest weight is used, and a warning says which. Italic styles are skipped. |
| Inter Regular is missing | The run stops with an error. The plugin needs Inter Regular for new text layers. |

## Manual test checklist

Do this in the Figma desktop app, in a new empty file. Tick each item and write down anything that
differs.

**Loading**

- [ ] The plugin imports from `apps/figma-plugin/manifest.json` and opens a window.
- [ ] Pasting random text shows a clear problem message, and **Create design system** stays disabled.
- [ ] Pasting an export cut off halfway shows the "damaged or incomplete" message.
- [ ] Pasting a valid export shows its name, style and note, and enables the button.
- [ ] Choosing the downloaded `.figma.json` file works the same as pasting.

**First run (Minimal, Default variant)**

- [ ] The progress text changes while it runs, and the result says "Design system ready".
- [ ] Variables: `Primitives`, `Semantic` (with Light and Dark modes) and `Layout` exist.
- [ ] Semantic names look right, for example `surface/default` and `primary/default`.
- [ ] Text styles: Display, Heading (3), Body (3), Label and Caption. Fonts are correct.
- [ ] Effect styles `Shadow/sm`, `Shadow/md` and `Shadow/lg` exist.
- [ ] Pages Cover, Foundations and Components exist. The Cover shows the name, style and disclaimer.
- [ ] Foundations shows primitive colors, semantic colors, typography, spacing, radius and shadows.
- [ ] Components shows Button, Input, Checkbox, Card and Badge as component sets with variants.
- [ ] Select a button and check that its fill, text color, radius and height are bound to variables.
- [ ] Switch a frame's `Semantic` mode between Light and Dark. Colors change.
- [ ] Drag an instance of Button into a frame. The Label text property can be edited.

**Second run**

- [ ] Run the same export again. The result says 0 items were created.
- [ ] Your instance from before is still connected to its component.
- [ ] Rename one variable, then run again. It is found, not duplicated.
- [ ] Delete one component, then run again. It is made again.
- [ ] Edit some text on the Cover, then run again. Your edit stays.
- [ ] Add your own layer inside a generated frame, then run again. Your layer stays.

**Changing the design**

- [ ] Change the brand color in the web app, export, run again. Colors update everywhere and nothing
      new is created.
- [ ] Switch to a style that uses other palette steps (for example Material-style). A note says how
      many old variables were left in place.
- [ ] Choose a variant with a font that your Figma does not have. A warning appears and Inter is used.
- [ ] Material-style: the Cover shows the "Not affiliated with or endorsed by Google" disclaimer.

**Limits**

- [ ] On a plan with a page limit, whatever does not get its own page becomes a frame on the open page, and a note says which.
- [ ] On a plan with one mode per collection, `Semantic Light` and `Semantic Dark` exist, with a note.

**Other**

- [ ] The window follows Figma's light and dark theme.
- [ ] Undo (Cmd/Ctrl+Z) once after a run. Write down how much it undoes.
- [ ] Closing the plugin window while it runs does not leave Figma stuck. Write down what happens.
