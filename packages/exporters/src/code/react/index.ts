import type { FontUnit } from '../../css-format';
import { readmeFor } from '../readme';
import { npmPackageName } from '../safe-names';
import type { ExportTarget } from '../target';
import { type Include, tokensCss, UI_COMPONENTS, uiExports } from '../ui-sources';
import { USE_BREAKPOINT } from './hook';
import { packageJson, TSCONFIG, VITE_CONFIG } from './project-files';
import { tokensModule } from './tokens-ts';

export interface ReactTargetOptions {
  include: Include;
  fontUnit: FontUnit;
}

const COMPONENTS_FOLDER = './components/';

export const reactTarget: ExportTarget<ReactTargetOptions> = {
  id: 'react',
  label: 'React',
  defaultOptions: { include: 'components', fontUnit: 'rem' },
  build(designSystem, { include, fontUnit }) {
    const components = include === 'components';
    const name = npmPackageName(designSystem.meta.name);
    const entry = [
      "import './tokens.css';",
      "export * from './tokens';",
      "export { type BreakpointId, useBreakpoint } from './useBreakpoint';",
      ...(components ? [uiExports(COMPONENTS_FOLDER)] : []),
    ].join('\n');
    return [
      { path: 'package.json', content: packageJson(designSystem) },
      { path: 'tsconfig.json', content: TSCONFIG },
      { path: 'vite.config.ts', content: VITE_CONFIG },
      { path: 'src/tokens.css', content: tokensCss(designSystem, { fontUnit, include }) },
      { path: 'src/tokens.ts', content: tokensModule(designSystem) },
      { path: 'src/useBreakpoint.ts', content: USE_BREAKPOINT },
      { path: 'src/index.ts', content: `${entry}\n` },
      ...(components
        ? UI_COMPONENTS.flatMap(({ name: component, source, css }) => [
            { path: `src/components/${component}/${component}.tsx`, content: source },
            { path: `src/components/${component}/${component}.css`, content: css },
          ])
        : []),
      readmeFor(designSystem, {
        title: 'React',
        about: components
          ? 'React components (Badge, Button, Card, Checkbox, Input) styled with the CSS variables of this style, typed constants for every token, and a `useBreakpoint` hook. React is the only dependency.'
          : 'CSS variables and typed constants for every token of this style, and a `useBreakpoint` hook. React is the only dependency.',
        install: [
          'Copy the `src` folder into your project and import from `src/index.ts`. Or keep this folder as a package: run `npm install` and `npm run build` here, then run `npm pack` and install the `.tgz` file in your app.',
          'Use React 19.',
          'Set `data-theme="dark"` or `data-theme="light"` on the `html` element to choose a mode. Without it, the mode follows the system.',
        ],
        usage: {
          language: 'tsx',
          code: [
            `import { ${components ? 'Button, ' : ''}colors, useBreakpoint } from '${name}';`,
            `import '${name}/style.css'; // not needed when you copy src`,
            '',
            'export function Example() {',
            '  const breakpoint = useBreakpoint();',
            ...(components
              ? [`  return <Button>Save ({breakpoint})</Button>;`]
              : [`  return <p style={{ color: colors.light.text }}>Now at {breakpoint}</p>;`]),
            '}',
          ].join('\n'),
        },
      }),
    ];
  },
};
