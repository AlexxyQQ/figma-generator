import {
  type DesignSystem,
  radiusRoles,
  resolveColor,
  type SemanticRole,
  spacingRoles,
  toKebabCase,
  typeRoles,
} from '@dsg/core';
import { escapeHtml } from '../safe-text';
import { type DemoGroup, demoSections } from './components';
import { googleFontUrls } from './fonts';

export interface PageOptions {
  components: boolean;
  googleFonts: boolean;
}

const attribute = (value: string): string => escapeHtml(value);

function swatches(designSystem: DesignSystem): string {
  const { semantic, palettes } = designSystem;
  const roles = Object.keys(semantic.light) as SemanticRole[];
  const items = roles.map((role) => {
    const light = resolveColor(palettes, semantic.light[role]);
    const dark = resolveColor(palettes, semantic.dark[role]);
    const name = `--color-${toKebabCase(role)}`;
    return `<li class="docs-swatch">
  <div class="docs-swatch__color" style="background: var(${attribute(name)})"></div>
  <strong>${escapeHtml(role)}</strong>
  <code>${escapeHtml(name)}</code>
  <span class="docs-muted">Light ${escapeHtml(light)}</span>
  <span class="docs-muted">Dark ${escapeHtml(dark)}</span>
</li>`;
  });
  return `<ul class="docs-swatches">\n${items.join('\n')}\n</ul>`;
}

function ramps({ palettes }: DesignSystem): string {
  return Object.entries(palettes)
    .map(([palette, steps]) => {
      const cells = Object.entries(steps).map(([step, hex]) => {
        const name = `--palette-${toKebabCase(palette)}-${toKebabCase(step)}`;
        return `<div class="docs-ramp__step"><div class="docs-ramp__color" style="background: var(${attribute(name)})"></div><span>${escapeHtml(step)}</span><span class="docs-muted">${escapeHtml(hex)}</span></div>`;
      });
      return `<div class="docs-group"><h3>${escapeHtml(palette)}</h3><div class="docs-ramp">${cells.join('')}</div></div>`;
    })
    .join('\n');
}

function typeScale(designSystem: DesignSystem): string {
  return typeRoles(designSystem)
    .map(([role, { value: style }]) => {
      const prefix = `--text-${toKebabCase(role)}`;
      const css = [
        `font-family: var(${prefix}-font)`,
        `font-weight: var(${prefix}-weight)`,
        `font-size: var(${prefix}-size)`,
        `line-height: var(${prefix}-line-height)`,
        `letter-spacing: var(${prefix}-letter-spacing)`,
      ].join('; ');
      const facts = `${style.fontSize}px / ${style.lineHeight}px, weight ${style.fontWeight}, ${style.fontFamily}`;
      return `<div class="docs-type">
  <span class="docs-muted"><code>${escapeHtml(prefix)}</code>: ${escapeHtml(facts)}</span>
  <span class="docs-type__sample" style="${attribute(css)}">The quick brown fox jumps over the lazy dog</span>
</div>`;
    })
    .join('\n');
}

function spacingScale(designSystem: DesignSystem): string {
  const items = spacingRoles(designSystem).map(([role, value]) => {
    const name = `--space-${toKebabCase(role)}`;
    return `<div class="docs-scale__item"><div class="docs-scale__bar" style="width: var(${attribute(name)})"></div><code>${escapeHtml(name)}</code><span class="docs-muted">${value}px</span></div>`;
  });
  return `<div class="docs-scale">${items.join('')}</div>`;
}

function radiusScale(designSystem: DesignSystem): string {
  const items = radiusRoles(designSystem).map(([role, value]) => {
    const name = `--radius-${toKebabCase(role)}`;
    return `<div class="docs-scale__item"><div class="docs-scale__box" style="border-radius: var(${attribute(name)})"></div><code>${escapeHtml(name)}</code><span class="docs-muted">${value}px</span></div>`;
  });
  return `<div class="docs-scale">${items.join('')}</div>`;
}

function shadowScale({ shadows }: DesignSystem): string {
  const items = Object.keys(shadows).map((level) => {
    const name = `--shadow-${toKebabCase(level)}`;
    return `<div class="docs-scale__item"><div class="docs-scale__box" style="box-shadow: var(${attribute(name)})"></div><code>${escapeHtml(name)}</code></div>`;
  });
  return `<div class="docs-scale">${items.join('')}</div>`;
}

function gridDemo({ layout }: DesignSystem): string {
  const rows = layout.breakpoints.map((breakpoint) => {
    const cells = '<div class="docs-grid-demo__cell"></div>'.repeat(breakpoint.columns);
    const width = breakpoint.maxWidth ? `, content up to ${breakpoint.maxWidth}px` : '';
    const style = `--ds-columns: ${breakpoint.columns}; --ds-gutter: ${breakpoint.gutter}px`;
    return `<div class="docs-grid-demo">
  <span><strong>${escapeHtml(breakpoint.label)}</strong> <span class="docs-muted">from ${breakpoint.minWidth}px: ${breakpoint.columns} columns, ${breakpoint.gutter}px gutter, ${breakpoint.margin}px margin${width}</span></span>
  <div class="ds-grid" style="${attribute(style)}">${cells}</div>
</div>`;
  });
  return rows.join('\n');
}

function group({ title, note, cells }: DemoGroup, id: string): string {
  const demos = cells
    .map(
      ({ caption, html }) =>
        `<div class="docs-cell">${html}<span class="docs-cell__caption">${escapeHtml(caption)}</span></div>`,
    )
    .join('\n');
  const code = cells
    .map((demo) => demo.code ?? demo.html)
    .filter(Boolean)
    .join('\n');
  return `<div class="docs-group">
  <h3>${escapeHtml(title)}</h3>
  <div class="docs-cells">
${demos}
  </div>
  ${note ? `<p class="docs-muted">${escapeHtml(note)}</p>` : ''}
  <div class="docs-code">
    <div class="docs-code__bar"><button type="button" class="docs-copy" data-copy="${id}">Copy</button></div>
    <pre><code id="${id}">${escapeHtml(code)}</code></pre>
  </div>
</div>`;
}

function section(id: string, title: string, intro: string, body: string): string {
  return `<section class="docs-section" id="${id}" aria-labelledby="${id}-title">
  <h2 id="${id}-title">${escapeHtml(title)}</h2>
  ${intro ? `<p class="docs-muted">${escapeHtml(intro)}</p>` : ''}
${body}
</section>`;
}

function breakpointTable({ layout }: DesignSystem): string {
  const rows = layout.breakpoints.map(
    (b) =>
      `<tr><th scope="row">${escapeHtml(b.label)}</th><td>${b.minWidth}px</td><td>${b.columns}</td><td>${b.gutter}px</td><td>${b.margin}px</td><td>${b.maxWidth ? `${b.maxWidth}px` : 'none'}</td></tr>`,
  );
  return `<div class="docs-table-wrap"><table class="docs-table">
<thead><tr><th scope="col">Breakpoint</th><th scope="col">From</th><th scope="col">Columns</th><th scope="col">Gutter</th><th scope="col">Margin</th><th scope="col">Content width</th></tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table></div>`;
}

function componentSections(): string[] {
  let count = 0;
  return demoSections().map(({ id, title, groups }) =>
    section(id, title, '', groups.map((demo) => group(demo, `snippet-${++count}`)).join('\n')),
  );
}

/** The documentation page. It uses the same stylesheets as the export, so it is a live example. */
export function documentationPage(
  designSystem: DesignSystem,
  { components, googleFonts }: PageOptions,
): string {
  const { name, presetName, disclaimer } = designSystem.meta;
  const sections = [
    section(
      'colors',
      'Colors',
      'Semantic colors change with the mode. Palettes do not.',
      `${swatches(designSystem)}\n${ramps(designSystem)}`,
    ),
    section('typography', 'Type scale', 'Sizes are set in CSS variables.', typeScale(designSystem)),
    section(
      'spacing',
      'Spacing, corners and shadows',
      '',
      `${spacingScale(designSystem)}\n${radiusScale(designSystem)}\n${shadowScale(designSystem)}`,
    ),
    section(
      'grid',
      'Grid',
      'Use .ds-container for the page margins and .ds-grid for the columns. They follow the breakpoints.',
      `${breakpointTable(designSystem)}\n${gridDemo(designSystem)}`,
    ),
    ...(components ? componentSections() : []),
  ];
  const links = [
    ...(googleFonts
      ? googleFontUrls(designSystem).map(
          (url) => `<link rel="stylesheet" href="${attribute(url)}">`,
        )
      : []),
    '<link rel="stylesheet" href="tokens.css">',
    ...(components ? ['<link rel="stylesheet" href="components.css">'] : []),
    '<link rel="stylesheet" href="docs.css">',
  ];
  const nav = [
    ['colors', 'Colors'],
    ['typography', 'Type'],
    ['spacing', 'Spacing'],
    ['grid', 'Grid'],
    ...(components ? demoSections().map(({ id, title }) => [id, title] as const) : []),
  ]
    .map(([id, label]) => `<a href="#${id}">${escapeHtml(label ?? '')}</a>`)
    .join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(name)} design system</title>
${links.join('\n')}
</head>
<body>
<a class="docs-skip" href="#main">Skip to content</a>
<header class="docs-header">
  <div class="ds-container">
    <div class="docs-header__bar">
      <div>
        <h1>${escapeHtml(name)}</h1>
        <p class="docs-muted">Based on ${escapeHtml(presetName)}</p>
      </div>
      <button type="button" class="docs-theme" data-theme-toggle aria-pressed="false">Dark mode</button>
    </div>
    ${disclaimer ? `<p class="docs-muted">${escapeHtml(disclaimer)}</p>` : ''}
    <nav class="docs-nav" aria-label="Sections">
${nav}
    </nav>
  </div>
</header>
<main id="main" class="ds-container">
${sections.join('\n')}
</main>
<p id="docs-status" class="docs-status" role="status"></p>
<script src="docs.js"></script>
</body>
</html>
`;
}
