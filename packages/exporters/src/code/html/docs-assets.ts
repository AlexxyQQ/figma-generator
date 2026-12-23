/** The few styles and the small script of the documentation page. Nothing in them depends on the design. */

export const DOCS_CSS = `/* Layout of the documentation page. Colors and type come from tokens.css. */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--color-background);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: var(--text-body-md-size);
  line-height: var(--text-body-md-line-height);
}

h1,
h2,
h3 {
  margin: 0;
  font-family: var(--font-heading);
}

h2 {
  font-size: var(--text-heading-lg-size);
  line-height: var(--text-heading-lg-line-height);
}

h3 {
  font-size: var(--text-heading-sm-size);
  line-height: var(--text-heading-sm-line-height);
}

code,
pre {
  font-family: var(--font-mono);
  font-size: 0.875em;
}

.docs-skip {
  position: absolute;
  left: var(--space-sm);
  top: -4rem;
  padding: var(--space-xs) var(--space-sm);
  background: var(--color-surface-raised);
}

.docs-skip:focus {
  top: var(--space-sm);
}

.docs-header {
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.docs-header__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding-block: var(--space-lg);
}

.docs-header h1 {
  font-size: var(--text-display-size);
  line-height: var(--text-display-line-height);
}

.docs-muted {
  margin: 0;
  color: var(--color-text-muted);
}

.docs-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs) var(--space-md);
  padding-bottom: var(--space-md);
}

.docs-nav a {
  color: var(--color-primary-text);
}

.docs-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  padding-block: var(--space-2xl);
  border-bottom: 1px solid var(--color-border);
}

.docs-section > p {
  margin: 0;
}

.docs-theme {
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface-raised);
  color: var(--color-text);
  font: inherit;
  cursor: pointer;
}

.docs-theme[aria-pressed="true"] {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.docs-theme:focus-visible,
.docs-copy:focus-visible,
.docs-nav a:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.docs-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  gap: var(--space-md);
  margin: 0;
  padding: 0;
  list-style: none;
}

.docs-swatch {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  min-width: 0;
  font-size: 0.8125rem;
}

.docs-swatch__color {
  height: 3rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.docs-swatch code {
  overflow-wrap: anywhere;
}

.docs-ramp {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(3.5rem, 1fr));
  gap: var(--space-2xs);
}

.docs-ramp__step {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  font-size: 0.75rem;
}

.docs-ramp__color {
  height: 2.5rem;
  border-radius: var(--radius-sm);
}

.docs-type {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  padding-block: var(--space-sm);
  border-top: 1px solid var(--color-border);
}

.docs-type__sample {
  overflow-wrap: anywhere;
}

.docs-scale {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-lg);
  align-items: flex-end;
}

.docs-scale__item {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  font-size: 0.8125rem;
}

.docs-scale__bar {
  height: var(--space-md);
  background: var(--color-primary);
}

.docs-scale__box {
  width: 4.5rem;
  height: 4.5rem;
  border: 1px solid var(--color-border);
  background: var(--color-surface-raised);
}

.docs-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.docs-table th,
.docs-table td {
  padding: var(--space-xs) var(--space-sm);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
}

.docs-table-wrap {
  overflow-x: auto;
}

.docs-grid-demo {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.docs-grid-demo .ds-grid {
  padding: var(--space-xs);
  border: 1px dashed var(--color-border-strong);
}

.docs-grid-demo__cell {
  height: 2rem;
  background: var(--color-primary-subtle);
}

.docs-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.docs-cells {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-lg);
  align-items: flex-start;
}

.docs-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-xs);
  min-width: 0;
}

.docs-cell__caption {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.docs-code {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-sunken);
}

.docs-code pre {
  margin: 0;
  line-height: 1.5;
  padding: var(--space-md);
  overflow-x: auto;
}

.docs-code__bar {
  display: flex;
  justify-content: flex-end;
  padding: var(--space-xs) var(--space-xs) 0;
}

.docs-copy {
  padding: var(--space-2xs) var(--space-sm);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-surface-raised);
  color: var(--color-text);
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

.docs-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`;

export const DOCS_JS = `(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const status = document.getElementById('docs-status');

  const isDark = () => (root.dataset.theme || (system.matches ? 'dark' : 'light')) === 'dark';
  const showTheme = () => toggle.setAttribute('aria-pressed', String(isDark()));
  toggle.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    showTheme();
  });
  system.addEventListener('change', showTheme);
  showTheme();

  for (const box of document.querySelectorAll('[data-indeterminate]')) box.indeterminate = true;

  async function copy(code) {
    try {
      await navigator.clipboard.writeText(code.textContent);
    } catch {
      // Without clipboard access (some browsers on file pages), select the text for Ctrl+C.
      getSelection().selectAllChildren(code);
      return document.execCommand('copy');
    }
    return true;
  }

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const copied = await copy(document.getElementById(button.dataset.copy));
      status.textContent = copied ? 'Copied' : 'Press Ctrl+C to copy the selected code';
    });
  }
})();
`;
