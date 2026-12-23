import type { DesignSystem } from '@dsg/core';
import { npmPackageName } from '../safe-names';
import { oneLine } from '../safe-text';

/** Versions of the tools the project builds with. React itself is only a peer dependency. */
const REACT_RANGE = '^19.0.0';

export function packageJson(designSystem: DesignSystem): string {
  const name = npmPackageName(designSystem.meta.name);
  const manifest = {
    name,
    version: '0.1.0',
    private: true,
    description: `${oneLine(designSystem.meta.name)} design system for React`,
    type: 'module',
    sideEffects: ['**/*.css'],
    main: './dist/index.js',
    types: './dist/index.d.ts',
    exports: {
      '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      './style.css': './dist/style.css',
    },
    files: ['dist', 'src'],
    scripts: {
      typecheck: 'tsc --noEmit',
      build: 'vite build && tsc --noEmit false --declaration --emitDeclarationOnly --outDir dist',
    },
    peerDependencies: { react: REACT_RANGE },
    devDependencies: {
      '@types/react': '^19.3.4',
      react: '^19.3.1',
      typescript: '^7.1.2',
      vite: '^8.4.5',
    },
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

export const TSCONFIG = `${JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2022',
      lib: ['ES2023', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      moduleResolution: 'Bundler',
      jsx: 'react-jsx',
      strict: true,
      noUncheckedIndexedAccess: true,
      verbatimModuleSyntax: true,
      isolatedModules: true,
      skipLibCheck: true,
      noEmit: true,
      rootDir: 'src',
      // Lets TypeScript accept `import './Button.css'`.
      types: ['vite/client'],
    },
    include: ['src'],
  },
  null,
  2,
)}\n`;

/** One JavaScript file and one style sheet. React stays outside, so the app brings its own. */
export const VITE_CONFIG = `import { defineConfig } from 'vite';

export default defineConfig({
  // Without this, the build can emit the development form of JSX, which breaks in a production app.
  oxc: { jsx: { runtime: 'automatic', development: false } },
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'style' },
    rollupOptions: { external: ['react', 'react/jsx-runtime'] },
  },
});
`;
