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

## What it creates

| Where | What |
| --- | --- |
| Variables, `Primitives` | One color per palette step. |
| Variables, `Semantic` | Colors by role (`surface/default`, `primary/default`), with Light and Dark modes. They alias the primitives. |
| Variables, `Typography` | For every text style: `font-family`, `weight`, `size`, `line-height` and `letter-spacing`, for example `Heading/Large/size`. Styles with a smaller size on phones get a second mode, `Compact`, next to `Regular`. |
| Variables, `Layout` | `space/<role>` and `radius/<role>`, which components use. When the style has its own steps (`spacing/<step>`, `corner/<step>`), the role variables are aliases of them. Also `border/<step>` widths, `motion/<step>` durations and the component sizes. |
| Variables, `Grid` | For every breakpoint: `columns`, `gutter`, `margin`, `min-width` and, if it has one, `max-width`. |
| Text styles | One per step of the style's own type scale, named `Group/Label`, for example `Heading/Large`. Each follows the Typography variables. |
| Grid styles | One per breakpoint, named `Grid/<Breakpoint>`. Columns that stretch between the margins, or centered columns of a fixed size when the breakpoint has a maximum width. Count, gutter and margin follow the Grid variables. |
| Effect styles | One per shadow level, `Shadow/sm` and so on. Each layer keeps its color and can be an inner shadow. |
| Pages | `Cover`, `Foundations` (colors, the style's own type scale, spacing steps, radius steps, grid, shadows) and `Components` (Button, Input, Checkbox, Card, Badge). |

Components are bound to the role variables and look up text styles by role, so they work with any
style's own names.

## What a second run does

Running again is safe. It updates the file; it does not make a second copy.

- Every item the plugin makes (variables, collections, styles, pages, frames, components) is tagged with
  a key in Figma's plugin data (`dsg.key`). A second run finds items by that key, not by name. If you
  rename a variable or a component, it is still found.
- Existing items are updated in place and keep their ids. Instances of the components in your own
  designs stay connected, and variable bindings stay.
- Items you made yourself are never touched, because they have no key.
- The first version of the plugin made one text style per role (`display`, `headingLg` and so on). A
  style that a role points at keeps that role's key, so a file made by the first version is updated and
  not copied. When several roles use one style, the role that comes first in alphabetical order owns it.
  The other styles are keyed by their own id.
- A style, grid style or shadow style follows the design system's names. If you rename one, your name
  stays.
- Text you edited in the generated pages stays. Starting text is only written when a layer is first
  made.
- Variables and styles from an earlier run that are no longer part of the design are **left in place**,
  and the result lists how many. Drawings on the generated pages that are no longer needed are removed, unless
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
| A font is not available in Figma | The text style uses Inter instead, and a warning names the font. The Typography variables hold Inter too. |
| A font has no style at the requested weight | The nearest weight is used, and a warning says which. Italic styles are skipped. |
| One mode per collection, and the style has smaller sizes for phones | The `Typography` variables hold the regular values only, and a note says so. |
| Figma refuses a variable on a text style field | That field keeps its plain value, and a note says so. The variables still exist. |
| Figma refuses a variable on a layout grid field | That field keeps its plain number, and a note says so. Figma's guide shows only `count` as bindable, so gutter and margin may fall back. |
| A name has `.`, `{` or `}` | Those characters are replaced with spaces in variable names, because Figma does not accept them. |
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
- [ ] Variables: `Primitives`, `Semantic` (with Light and Dark modes), `Typography`, `Layout` and `Grid` exist.
- [ ] Semantic names look right, for example `surface/default` and `primary/default`.
- [ ] Text styles: Display, Heading (3), Body (3), Label and Caption. Fonts are correct.
- [ ] Select a text style. Its font, size, line height and letter spacing show a variable (a purple tag),
      and changing the variable in `Typography` changes the style. Note which of the five fields Figma
      accepted.
- [ ] Grid styles `Grid/Compact` and so on exist. Apply one to a frame: the columns, gutter and margin
      match. Note which of count, gutter and margin show a variable.
- [ ] Effect styles `Shadow/sm`, `Shadow/md` and `Shadow/lg` exist.
- [ ] Pages Cover, Foundations and Components exist. The Cover shows the name, style and disclaimer.
- [ ] Foundations shows primitive colors, semantic colors, typography, spacing, radius, grid and shadows.
- [ ] The grid section has one frame per breakpoint with its columns showing.
- [ ] Components shows Button, Input, Checkbox, Card and Badge as component sets with variants.
- [ ] Select a button and check that its fill, text color, radius and height are bound to variables.
- [ ] Switch a frame's `Semantic` mode between Light and Dark. Colors change.
- [ ] Drag an instance of Button into a frame. The Label text property can be edited.

**Style with its own scale (Material-style or another with its own step names)**

- [ ] The text styles carry the style's names, grouped in folders (for example `Headline/Large`).
- [ ] The Foundations typography, spacing and radius sections list the style's own steps.
- [ ] `Layout` has `spacing/<step>` variables, and `space/md` points at one of them.
- [ ] On a Professional plan, `Typography` has `Regular` and `Compact` modes. Setting a frame to
      `Compact` makes text smaller. On Starter, a note says only the regular values were made.

**Second run**

- [ ] Run the same export again. The result says 0 items were created.
- [ ] Your instance from before is still connected to its component.
- [ ] Rename one variable, then run again. It is found, not duplicated.
- [ ] Delete one component, then run again. It is made again.
- [ ] Edit some text on the Cover, then run again. Your edit stays.
- [ ] Add your own layer inside a generated frame, then run again. Your layer stays.
- [ ] Rename a text style, then run again. It is found, not duplicated, and keeps your name.
- [ ] The text styles are still bound to variables after the second run.
- [ ] Open a file made by an earlier version of the plugin and run again. Text styles keep their ids and
      nothing is duplicated.

**Changing the design**

- [ ] Change the brand color in the web app, export, run again. Colors update everywhere and nothing
      new is created.
- [ ] Switch to a style that uses other palette steps (for example Material-style). A note says how
      many old variables and styles were left in place.
- [ ] Paste an export made by an earlier version of the app. The window says to export again, and
      **Create design system** stays disabled.
- [ ] Choose a variant with a font that your Figma does not have. A warning appears and Inter is used.
- [ ] Material-style: the Cover shows the "Not affiliated with or endorsed by Google" disclaimer.

**Limits**

- [ ] On a plan with a page limit, whatever does not get its own page becomes a frame on the open page, and a note says which.
- [ ] On a plan with one mode per collection, `Semantic Light` and `Semantic Dark` exist, with a note,
      and `Typography` has only `Regular`.

**Other**

- [ ] The window follows Figma's light and dark theme.
- [ ] Undo (Cmd/Ctrl+Z) once after a run. Write down how much it undoes.
- [ ] Closing the plugin window while it runs does not leave Figma stuck. Write down what happens.
