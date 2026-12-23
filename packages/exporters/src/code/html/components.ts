import { BADGE_TYPES, BUTTON_STYLES } from '@dsg/core';
import { escapeHtml } from '../safe-text';

/** One state of a component: what it looks like and the markup to copy. */
export interface DemoCell {
  caption: string;
  html: string;
  /** What to copy, when it differs from the markup shown on this page. Empty for nothing. */
  code?: string;
}

export interface DemoGroup {
  title: string;
  /** Plain text under the demo. */
  note?: string;
  cells: DemoCell[];
}

export interface DemoSection {
  id: string;
  title: string;
  groups: DemoGroup[];
}

const cell = (caption: string, html: string, code?: string): DemoCell => ({
  caption,
  html,
  ...(code === undefined ? {} : { code }),
});

function buttonGroup(variant: string): DemoGroup {
  const button = (attributes = '') =>
    `<button type="button" class="ds-button ds-button--${variant}"${attributes}>Button</button>`;
  return {
    title: variant,
    cells: [
      cell('default', button()),
      cell('hover', button(' data-state="hover"'), ''),
      cell('focus', button(' data-state="focus"'), ''),
      cell('disabled', button(' disabled')),
    ],
  };
}

const field = (id: string, label: string, note: { text: string; error?: boolean }, input = '') => {
  const noteId = `${id}-note`;
  const invalid = note.error ? ' aria-invalid="true"' : '';
  const text = note.error ? `Error: ${note.text}` : note.text;
  const errorMark = note.error ? ' data-error' : '';
  return [
    '<div class="ds-field">',
    `  <label for="${id}" class="ds-field__label">${label}</label>`,
    `  <input id="${id}" class="ds-input"${input}${invalid} aria-describedby="${noteId}">`,
    `  <span id="${noteId}" class="ds-field__note"${errorMark}>${escapeHtml(text)}</span>`,
    '</div>',
  ].join('\n');
};

const checkbox = (label: string, attributes = '') =>
  [
    '<label class="ds-checkbox">',
    `  <input type="checkbox" class="ds-checkbox__input"${attributes}>`,
    `  <span class="ds-checkbox__label">${label}</span>`,
    '</label>',
  ].join('\n');

const badge = (tone: string) => `<span class="ds-badge ds-badge--${tone}">${tone}</span>`;

const CARD = [
  '<div class="ds-card">',
  '  <h3 class="ds-card__title">Card title</h3>',
  '  <p class="ds-card__body">A short description that shows body text on a raised surface.</p>',
  '</div>',
].join('\n');

const MIXED_NOTE =
  '<!-- The mixed state cannot be written in HTML. Set it from script: input.indeterminate = true -->';

/** Every component in every state, as the same markup the React components render. */
export function demoSections(): DemoSection[] {
  const mixed = checkbox('Mixed', ' data-indeterminate');
  return [
    {
      id: 'buttons',
      title: 'Buttons',
      groups: BUTTON_STYLES.map(buttonGroup),
    },
    {
      id: 'inputs',
      title: 'Inputs',
      groups: [
        {
          title: 'Text field',
          note: 'An error sets aria-invalid and is read out with the field through aria-describedby.',
          cells: [
            cell(
              'default',
              field('demo-default', 'Default', { text: 'Helper text' }, ' placeholder="Type here"'),
            ),
            cell(
              'focus',
              field(
                'demo-focus',
                'Focused',
                { text: 'Typing' },
                ' value="Typing" data-state="focus"',
              ),
              '',
            ),
            cell(
              'error',
              field(
                'demo-error',
                'Error',
                { text: 'Enter a full email', error: true },
                ' value="name@"',
              ),
            ),
            cell(
              'disabled',
              field('demo-disabled', 'Disabled', { text: 'Locked' }, ' value="Locked" disabled'),
            ),
          ],
        },
      ],
    },
    {
      id: 'checkboxes',
      title: 'Checkboxes',
      groups: [
        {
          title: 'Checkbox',
          cells: [
            cell('unchecked', checkbox('Unchecked')),
            cell('checked', checkbox('Checked', ' checked')),
            cell('mixed', mixed, `${checkbox('Mixed')}\n${MIXED_NOTE}`),
            cell('disabled', checkbox('Disabled', ' disabled')),
            cell('disabled, checked', checkbox('Disabled, checked', ' checked disabled')),
          ],
        },
      ],
    },
    {
      id: 'cards',
      title: 'Cards and badges',
      groups: [
        { title: 'Card', cells: [cell('card', CARD)] },
        { title: 'Badge', cells: BADGE_TYPES.map((tone) => cell(tone, badge(tone))) },
      ],
    },
  ];
}
