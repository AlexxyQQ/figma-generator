import { type DesignDocument, DOCUMENT_VERSION, decodeDocument, encodeDocument } from '@dsg/core';
import { parseFigmaPayload } from '@dsg/exporters';
import { PRESETS } from '@dsg/presets';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { readShareLink } from '../state/shareLink';

/** Falls just short on one border, so there is something to fix. */
const UNREADABLE_BRAND = '#ff0099';

const preset = PRESETS[0];
if (!preset) throw new Error('No presets available');

async function openEditor() {
  const user = userEvent.setup();
  render(<App />);
  const [first] = await screen.findAllByRole('button', { name: new RegExp(`^${preset?.name}, `) });
  if (!first) throw new Error('No style card');
  await user.click(first);
  return user;
}

const previewVariable = (name: string) =>
  screen.getByRole('region', { name: /light preview/i }).style.getPropertyValue(name);

async function setBrandColor(user: ReturnType<typeof userEvent.setup>, text: string) {
  const field = screen.getByLabelText('Brand color');
  await user.clear(field);
  await user.type(field, text);
  return field;
}

beforeEach(() => {
  window.location.hash = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('gallery', () => {
  it('shows every style with its disclaimer', () => {
    render(<App />);
    for (const style of PRESETS) {
      expect(screen.getByRole('heading', { name: style.name, level: 2 })).toBeTruthy();
      expect(screen.getAllByText(style.disclaimer).length).toBeGreaterThan(0);
    }
  });

  it('opens the editor when a style is chosen', async () => {
    await openEditor();
    expect(screen.getByRole('textbox', { name: 'Design name' })).toBeTruthy();
    expect(screen.getByRole('region', { name: /light preview/i })).toBeTruthy();
  });
});

describe('brand color', () => {
  it('updates the preview variables', async () => {
    const user = await openEditor();
    const before = previewVariable('--color-primary');
    await setBrandColor(user, '#ff6600');
    expect(previewVariable('--color-primary')).not.toBe(before);
  });

  it('shows an error for an invalid color and leaves the preview unchanged', async () => {
    const user = await openEditor();
    const before = previewVariable('--color-primary');
    const field = await setBrandColor(user, '#f87c4');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('#f87c4');
    expect(previewVariable('--color-primary')).toBe(before);
  });
});

describe('history and reset', () => {
  it('undoes and redoes a change', async () => {
    const user = await openEditor();
    const before = previewVariable('--color-primary');
    await setBrandColor(user, '#ff6600');
    const changed = previewVariable('--color-primary');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(previewVariable('--color-primary')).toBe(before);
    await user.click(screen.getByRole('button', { name: 'Redo' }));
    expect(previewVariable('--color-primary')).toBe(changed);
  });

  it('treats a burst of color edits as one undo step', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const user = await openEditor();
    const before = previewVariable('--color-primary');
    await setBrandColor(user, '#ff6600');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(previewVariable('--color-primary')).toBe(before);
    expect((screen.getByRole('button', { name: 'Undo' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('undoes with the keyboard from a select, but leaves text fields to the browser', async () => {
    const user = await openEditor();
    await user.click(screen.getByRole('button', { name: 'Shape' }));
    const corners = screen.getByLabelText<HTMLSelectElement>('Corners');
    await user.selectOptions(corners, 'pill');
    screen.getByRole('textbox', { name: 'Design name' }).focus();
    await user.keyboard('{Control>}z{/Control}');
    expect(corners.value).toBe('pill');
    corners.focus();
    await user.keyboard('{Control>}z{/Control}');
    expect(corners.value).toBe('style');
  });

  it('resets one control and then everything', async () => {
    const user = await openEditor();
    const before = previewVariable('--color-primary');
    await setBrandColor(user, '#ff6600');
    await user.click(screen.getByRole('button', { name: 'Reset brand color' }));
    expect(previewVariable('--color-primary')).toBe(before);

    await user.click(screen.getByRole('button', { name: 'Shape' }));
    await user.selectOptions(screen.getByLabelText('Corners'), 'pill');
    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    expect((screen.getByLabelText('Corners') as HTMLSelectElement).value).toBe('style');
  });
});

describe('variants', () => {
  it('are their own starting point, so nothing counts as edited and reset returns to them', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: `${preset.name}, Ocean` }));
    const ocean = previewVariable('--color-primary');
    expect(ocean).toBe(preset.variants[1]?.changes.colors?.brand);
    expect(screen.queryByText('Edited')).toBeNull();

    await setBrandColor(user, '#ffc800');
    expect(previewVariable('--color-primary')).toBe('#ffc800');
    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    expect(previewVariable('--color-primary')).toBe(ocean);
  });
});

describe('contrast', () => {
  it('lists problems in plain words and fixes them all in one undoable step', async () => {
    const user = await openEditor();
    await setBrandColor(user, UNREADABLE_BRAND);
    await user.click(screen.getByRole('button', { name: /\d+ problems?/ }));
    expect(screen.getAllByText(/has a contrast of .* to 1/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Fix all' }));
    expect(screen.getByText('All text is readable')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Fix all' })).toBeTruthy();
  });
});

describe('share links', () => {
  it('round trips a design through the link', async () => {
    const user = await openEditor();
    await setBrandColor(user, '#ff6600');
    await user.click(screen.getByRole('button', { name: 'Share' }));
    const dialog = screen.getByRole('dialog');
    const link = (within(dialog).getByLabelText('Link') as HTMLInputElement).value;
    const result = readShareLink(new URL(link).hash);
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.document.changes.colors?.brand).toBe('#ff6600');

    document.body.innerHTML = '';
    window.location.hash = new URL(link).hash;
    render(<App />);
    expect(screen.getByRole('textbox', { name: 'Design name' })).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>('Brand color').value).toBe('#ff6600');
  });

  it('explains a damaged link instead of crashing', () => {
    window.location.hash = '#design=%7Bnot-a-design';
    render(<App />);
    expect(screen.getByRole('alert').textContent).toMatch(/damaged/i);
    expect(screen.getByRole('heading', { name: /start with a style/i })).toBeTruthy();
  });

  it('explains a damaged link pasted while a design is open, and keeps the design', async () => {
    await openEditor();
    act(() => {
      window.location.hash = '#design=%7Bnot-a-design';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('alert').textContent).toMatch(/damaged/i);
    expect(screen.getByRole('textbox', { name: 'Design name' })).toBeTruthy();
  });

  it('explains a link to an unknown style', () => {
    const document: DesignDocument = {
      schemaVersion: DOCUMENT_VERSION,
      name: 'Old',
      presetId: 'does-not-exist',
      variantId: 'default',
      presetVersion: 1,
      changes: {},
    };
    expect(decodeDocument(encodeDocument(document))).not.toBeNull();
    window.location.hash = `#design=${encodeDocument(document)}`;
    render(<App />);
    expect(screen.getByRole('alert').textContent).toMatch(/style/i);
  });
});

describe('export', () => {
  it('copies text the Figma plugin accepts', async () => {
    const user = await openEditor();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await user.click(screen.getByRole('button', { name: 'Export' }));
    await user.click(screen.getByRole('button', { name: 'Copy for Figma' }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(parseFigmaPayload(String(writeText.mock.calls[0]?.[0])).ok).toBe(true);
    expect(await screen.findByText('Copied to the clipboard.')).toBeTruthy();
  });

  it('offers the text when the clipboard is refused', async () => {
    const user = await openEditor();
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await user.click(screen.getByRole('button', { name: 'Export' }));
    await user.click(screen.getByRole('button', { name: 'Copy for Figma' }));
    expect(await screen.findByLabelText('Text to copy')).toBeTruthy();
  });
});
