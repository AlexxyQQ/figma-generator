import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The code exports read the CSS files of @dsg/ui as text (`?raw`). Vitest would give ''.
  test: { css: { include: /.+/ } },
});
