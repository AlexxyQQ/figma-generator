import { type DesignSystem, DOCUMENT_VERSION, generate } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { breakpointAt, gridGeometry, sampleWidth } from '../features/preview/grid';
import { PreviewPanel, type PreviewTab } from '../features/preview/PreviewPanel';
import { copyText, spacingToken } from '../features/preview/tokenNames';

const preset = PRESETS[0];
if (!preset) throw new Error('No presets available');

const designSystem: DesignSystem = generate(preset, {
  schemaVersion: DOCUMENT_VERSION,
  name: 'Preview test',
  presetId: preset.id,
  variantId: 'default',
  presetVersion: 1,
  changes: {},
});
const { breakpoints } = designSystem.layout;

function show(tab: PreviewTab) {
  const user = userEvent.setup();
  render(<PreviewPanel designSystem={designSystem} tab={tab} mode="light" />);
  return user;
}

afterEach(() => vi.unstubAllGlobals());

describe('copy formats', () => {
  it('writes Dart names that are valid even for steps that start with a digit', () => {
    expect(copyText(spacingToken('2xs'), 'dart').text).toBe('DsSpacing.space2xs');
    expect(copyText(spacingToken('md'), 'dart').text).toBe('DsSpacing.spaceMd');
  });

  it('copies CSS for tokens that have no hex', () => {
    expect(copyText(spacingToken('md'), 'hex')).toEqual({
      text: 'var(--space-md)',
      format: 'css',
    });
  });

  it('keeps hostile names out of copied text', () => {
    const { text } = copyText(spacingToken('x; } body { display: none'), 'css');
    expect(text).toBe('var(--space-x----body---display--none)');
    expect(copyText(spacingToken('x"); drop()//'), 'dart').text).toBe('DsSpacing.spaceXDrop');
  });
});

describe('grid geometry', () => {
  const [compact, , , large] = breakpoints;
  if (!compact || !large) throw new Error('Expected four breakpoints');

  it('picks the last breakpoint that has started', () => {
    expect(breakpointAt(breakpoints, 0)).toBe(compact);
    expect(breakpointAt(breakpoints, large.minWidth - 1)).not.toBe(large);
    expect(breakpointAt(breakpoints, large.minWidth)).toBe(large);
    expect(breakpointAt(breakpoints, 100000)).toBe(breakpoints.at(-1));
  });

  it('centers a grid that has a max width and keeps its columns inside it', () => {
    const maxWidth = large.maxWidth ?? 0;
    const boxWidth = maxWidth + 2 * large.margin;
    const grid = gridGeometry(large, boxWidth + 400);
    expect(grid.left).toBe(200);
    expect(grid.width).toBe(boxWidth);
    const last = grid.columns.at(-1);
    expect(grid.columns).toHaveLength(large.columns);
    expect((last?.x ?? 0) + (last?.width ?? 0)).toBeCloseTo(200 + boxWidth - large.margin);
  });

  it('draws no columns when they do not fit', () => {
    expect(gridGeometry(large, 100).columns).toEqual([]);
  });

  it('draws every breakpoint on a screen at least as wide as its own start', () => {
    breakpoints.forEach((breakpoint, index) => {
      expect(sampleWidth(breakpoints, index)).toBeGreaterThanOrEqual(breakpoint.minWidth);
    });
  });
});

describe('Foundations', () => {
  it('shows every style of the style’s own type scale with its numbers', () => {
    show('foundations');
    for (const style of designSystem.typography.styles) {
      expect(screen.getAllByText(style.label).length).toBeGreaterThan(0);
    }
    const compact = designSystem.typography.styles.filter((style) => style.compact);
    expect(screen.getAllByText(/compact \d/)).toHaveLength(compact.length);
  });

  it('shows the grid of every breakpoint', () => {
    show('foundations');
    const layout = screen.getByRole('heading', { name: 'Layout' }).closest('section');
    if (!layout) throw new Error('No layout section');
    for (const breakpoint of breakpoints) {
      expect(within(layout).getByText(breakpoint.label)).toBeTruthy();
    }
  });

  it('copies a token in the chosen format and announces it', async () => {
    const user = show('foundations');
    await user.click(screen.getByRole('button', { name: 'Copy primary as CSS variable' }));
    expect(await navigator.clipboard.readText()).toBe('var(--color-primary)');
    expect(screen.getAllByRole('status')[0]?.textContent).toBe('Copied primary as CSS variable');

    await user.click(screen.getByRole('radio', { name: 'Dart' }));
    expect(screen.getAllByRole('status')[0]?.textContent).toBe('');
    await user.click(screen.getByRole('button', { name: 'Copy primary as Dart' }));
    expect(await navigator.clipboard.readText()).toBe('context.dsColors.primary');

    await user.click(screen.getByRole('radio', { name: 'Hex' }));
    await user.click(screen.getByRole('button', { name: 'Copy primary as Hex' }));
    expect(await navigator.clipboard.readText()).toMatch(/^#[0-9a-f]{6}$/);
    await user.click(
      screen.getAllByRole('button', { name: /^Copy spacing md as/ })[0] as HTMLElement,
    );
    expect(await navigator.clipboard.readText()).toBe('var(--space-md)');
  });

  it('says so when the browser refuses to copy', async () => {
    const user = show('foundations');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Copy primary as CSS variable' }));
    expect(screen.getAllByRole('status')[0]?.textContent).toMatch(/^Could not copy primary/);
  });
});

describe('Show grid', () => {
  function stubWidth(width: number) {
    class FakeObserver {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as never);
      }
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', FakeObserver);
  }

  it.each(['components', 'foundations', 'example'] as const)(
    'puts the grid for the frame’s own width on the %s tab',
    async (tab) => {
      stubWidth(900);
      const user = show(tab);
      expect(screen.queryByText(/columns · 900px/)).toBeNull();
      await act(() => user.click(screen.getByRole('checkbox', { name: 'Show grid' })));
      const expected = breakpointAt(breakpoints, 900);
      expect(
        screen.getByText(`${expected?.label} · ${expected?.columns} columns · 900px`),
      ).toBeTruthy();
    },
  );

  it('can be turned off again', async () => {
    stubWidth(900);
    const user = show('components');
    const toggle = screen.getByRole('checkbox', { name: 'Show grid' });
    await user.click(toggle);
    await user.click(toggle);
    expect(screen.queryByText(/columns · 900px/)).toBeNull();
  });
});
