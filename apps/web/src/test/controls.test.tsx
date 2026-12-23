import { type Changes, changesSchema } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ControlsPanel } from '../features/editor/ControlsPanel';
import { LIMITS } from '../features/editor/limits';
import { useDesign } from '../features/editor/useDesign';
import { createDocument } from '../state/changes';
import { useSession } from '../state/useSession';

const [preset] = PRESETS;
if (!preset) throw new Error('No presets available');
const blank = createDocument(preset, preset.variants[0]);

/** The panel with the real history and generator, and the results printed so tests can read them. */
function Harness() {
  const session = useSession(blank);
  const design = useDesign(session.document ?? blank);
  if (!design || !session.document) return null;
  const { designSystem } = design;
  return (
    <>
      <button type="button" onClick={session.undo} disabled={!session.canUndo}>
        Undo
      </button>
      <ControlsPanel
        document={session.document}
        preset={design.preset}
        designSystem={designSystem}
        onEdit={session.edit}
      />
      <output data-testid="changes">{JSON.stringify(session.document.changes)}</output>
      <output data-testid="spacing">
        {designSystem.spacing.steps.map((step) => step.value).join(',')}
      </output>
      <output data-testid="grid">
        {designSystem.layout.breakpoints
          .map((item) => `${item.id}:${item.columns}:${item.gutter}:${item.maxWidth}`)
          .join(' ')}
      </output>
    </>
  );
}

const changes = (): Changes => JSON.parse(screen.getByTestId('changes').textContent ?? '{}');

type User = ReturnType<typeof userEvent.setup>;

function start() {
  render(<Harness />);
  return userEvent.setup();
}

const toggle = (user: User, title: string) => user.click(screen.getByText(title));
const group = (title: string) => within(screen.getByRole('group', { name: title }));

/** Opens the first row of a list of disclosures and returns what is inside it. */
async function openFirstRow(user: User, listTitle: string) {
  const [button] = group(listTitle).getAllByRole('button', { expanded: false });
  const row = button?.closest('section');
  if (!button || !row) throw new Error(`${listTitle} has no rows`);
  await user.click(button);
  return within(row);
}

afterEach(() => vi.restoreAllMocks());

describe('limits', () => {
  it('match what the document accepts, and no more', () => {
    const accepts = (value: Changes) => changesSchema.safeParse(value).success;
    const cases: [{ min: number; max: number }, (value: number) => Changes][] = [
      [LIMITS.baseSize, (baseSize) => ({ typography: { baseSize } })],
      [LIMITS.fontSize, (fontSize) => ({ typography: { overrides: { a: { fontSize } } } })],
      [LIMITS.lineHeight, (lineHeight) => ({ typography: { overrides: { a: { lineHeight } } } })],
      [
        LIMITS.letterSpacing,
        (letterSpacing) => ({ typography: { overrides: { a: { letterSpacing } } } }),
      ],
      [LIMITS.pixels, (value) => ({ spacing: { overrides: { a: value } } })],
      [LIMITS.columns, (columns) => ({ layout: { overrides: { a: { columns } } } })],
      [LIMITS.gutter, (gutter) => ({ layout: { overrides: { a: { gutter } } } })],
      [LIMITS.margin, (margin) => ({ layout: { overrides: { a: { margin } } } })],
      [LIMITS.minWidth, (minWidth) => ({ layout: { overrides: { a: { minWidth } } } })],
      [LIMITS.maxWidth, (maxWidth) => ({ layout: { overrides: { a: { maxWidth } } } })],
    ];
    for (const [{ min, max }, build] of cases) {
      expect(accepts(build(min)) && accepts(build(max))).toBe(true);
      expect(accepts(build(min - 1)) || accepts(build(max + 1))).toBe(false);
    }
  });
});

describe('sections', () => {
  it('open and close from the keyboard, with Color open first', async () => {
    const user = start();
    expect(screen.getByRole('button', { name: 'Color', expanded: true })).toBeTruthy();
    const typography = screen.getByRole('button', { name: 'Typography' });
    expect(typography.getAttribute('aria-expanded')).toBe('false');
    typography.focus();
    await user.keyboard('{Enter}');
    expect(typography.getAttribute('aria-expanded')).toBe('true');
    await user.keyboard(' ');
    expect(typography.getAttribute('aria-expanded')).toBe('false');
  });

  it('say Edited and reset everything in them, and nothing else', async () => {
    const user = start();
    await toggle(user, 'Shape');
    await user.selectOptions(screen.getByLabelText('Corners'), 'pill');
    await toggle(user, 'Effects');
    await user.click(screen.getByRole('radio', { name: 'Strong' }));
    expect(screen.getAllByText('Edited').length).toBeGreaterThan(1);

    await user.click(screen.getByRole('button', { name: 'Reset shape section' }));
    expect(changes()).toEqual({ shadows: 'strong' });
    expect(screen.queryByRole('button', { name: 'Reset shape section' })).toBeNull();
  });
});

describe('colors', () => {
  it('lets every palette be edited and shows the color in use first', async () => {
    const user = start();
    await toggle(user, 'Other colors');
    for (const label of ['Secondary', 'Gray', 'Danger', 'Warning', 'Success', 'Info']) {
      const field = screen.getByLabelText<HTMLInputElement>(`${label} color`);
      expect(field.value).toMatch(/^#[0-9a-f]{6}$/);
    }
    const gray = screen.getByLabelText('Gray color');
    await user.clear(gray);
    await user.type(gray, '#445566');
    expect(changes().colors).toEqual({ neutral: '#445566' });

    await user.click(screen.getByRole('button', { name: 'Reset gray color' }));
    expect(changes()).toEqual({});
  });
});

describe('typography', () => {
  it('turns a slider drag into one undo step', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(5000);
    const user = start();
    await toggle(user, 'Typography');
    const slider = screen.getByLabelText('Base size');
    for (const value of ['15', '16', '17', '18']) fireEvent.change(slider, { target: { value } });
    expect(changes().typography?.baseSize).toBe(18);

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(changes()).toEqual({});
  });

  it('stores choices and leaves no empty groups behind when they are reset', async () => {
    const user = start();
    await toggle(user, 'Typography');
    await user.selectOptions(screen.getByLabelText('Size ratio'), '1.2');
    await user.click(screen.getByRole('radio', { name: 'Relaxed' }));
    await user.selectOptions(screen.getByLabelText('Heading weight'), '700');
    expect(changes().typography).toEqual({ ratio: 1.2, lineHeight: 'relaxed', headingWeight: 700 });

    await user.click(screen.getByRole('button', { name: 'Reset size ratio' }));
    await user.click(screen.getByRole('button', { name: 'Reset line height' }));
    await user.click(screen.getByRole('button', { name: 'Reset heading weight' }));
    expect(changes()).toEqual({});
  });

  it('edits one type style, marks it in words, and resets it alone', async () => {
    const user = start();
    await toggle(user, 'Typography');
    await toggle(user, 'Type styles');
    const row = await openFirstRow(user, 'Type styles');
    const size = row.getByLabelText('Size');
    await user.clear(size);
    await user.type(size, '33');

    expect(Object.values(changes().typography?.overrides ?? {})).toEqual([{ fontSize: 33 }]);
    expect(screen.getAllByText('Changed')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /^Reset .* style$/ }));
    expect(changes()).toEqual({});
    expect(screen.queryByText('Changed')).toBeNull();
  });

  it('does not apply a size out of range, and puts the old one back on blur', async () => {
    const user = start();
    await toggle(user, 'Typography');
    await toggle(user, 'Type styles');
    const row = await openFirstRow(user, 'Type styles');
    const size = row.getByLabelText<HTMLInputElement>('Size');
    const before = size.value;
    await user.clear(size);
    await user.paste('500');

    expect(size.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Use a number from 6 to 200.');
    expect(changes()).toEqual({});
    await user.tab();
    expect(size.value).toBe(before);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('keeps what is typed while it is valid, such as a trailing dot', async () => {
    const user = start();
    await toggle(user, 'Typography');
    await toggle(user, 'Type styles');
    const row = await openFirstRow(user, 'Type styles');
    const spacing = row.getByLabelText<HTMLInputElement>('Letter spacing');
    await user.clear(spacing);
    await user.type(spacing, '1.');
    expect(spacing.value).toBe('1.');
    await user.type(spacing, '5');
    expect(Object.values(changes().typography?.overrides ?? {})).toEqual([{ letterSpacing: 1.5 }]);
  });
});

describe('spacing', () => {
  it('changes the base unit and a single step', async () => {
    const user = start();
    await toggle(user, 'Spacing');
    await user.click(screen.getByRole('radio', { name: '4' }));
    expect(changes().spacing?.base).toBe(4);

    await toggle(user, 'Spacing steps');
    const [firstStep] = group('Spacing steps').getAllByRole('textbox');
    if (!firstStep) throw new Error('Expected a spacing step');
    await user.clear(firstStep);
    await user.type(firstStep, '7');
    expect(screen.getByTestId('spacing').textContent?.split(',')[0]).toBe('7');

    await user.click(screen.getByRole('button', { name: 'Reset spacing section' }));
    expect(changes()).toEqual({});
  });
});

describe('layout', () => {
  it('changes a grid, and refuses a value that leaves no room for the columns', async () => {
    const user = start();
    await toggle(user, 'Layout');
    const row = await openFirstRow(user, 'Layout');
    const gutter = row.getByLabelText<HTMLInputElement>('Gutter');
    await user.clear(gutter);
    await user.type(gutter, '4');
    expect(changes().layout?.overrides).toBeDefined();
    const applied = screen.getByTestId('grid').textContent;

    await user.clear(gutter);
    await user.paste('200');
    expect(screen.getByRole('alert').textContent).toMatch(/no room/i);
    expect(screen.getByTestId('grid').textContent).toBe(applied);

    await user.tab();
    expect(gutter.value).toBe('4');
  });

  it('keeps a breakpoint from starting before the one ahead of it', async () => {
    const user = start();
    await toggle(user, 'Layout');
    const buttons = group('Layout').getAllByRole('button', { expanded: false });
    await user.click(buttons[1] as HTMLElement);
    const starts = screen.getByLabelText<HTMLInputElement>('Starts at');
    const before = changes();
    await user.clear(starts);
    await user.type(starts, '0');
    expect(screen.getByRole('alert').textContent).toMatch(/wider than/i);
    expect(changes()).toEqual(before);
  });

  it('can remove the width limit and bring it back', async () => {
    const user = start();
    await toggle(user, 'Layout');
    const buttons = group('Layout').getAllByRole('button', { expanded: false });
    await user.click(buttons.at(-1) as HTMLElement);
    expect(screen.getByLabelText('Max content width')).toBeTruthy();

    await user.click(screen.getByLabelText('No width limit'));
    expect(screen.queryByLabelText('Max content width')).toBeNull();
    expect(screen.getByTestId('grid').textContent).not.toMatch(/:1280/);

    await user.click(screen.getByLabelText('No width limit'));
    expect(screen.getByLabelText('Max content width')).toBeTruthy();
  });
});

describe('shape', () => {
  it('overrides one corner radius', async () => {
    const user = start();
    await toggle(user, 'Shape');
    await toggle(user, 'Corner radius steps');
    const [field] = group('Corner radius steps').getAllByRole('textbox');
    if (!field) throw new Error('Expected a radius field');
    await user.clear(field);
    await user.type(field, '3');
    expect(Object.values(changes().radius?.overrides ?? {})).toEqual([3]);
  });
});
