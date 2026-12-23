import {
  contrastRatio,
  type DesignDocument,
  type DesignSystem,
  generate,
  THEME_MODES,
} from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { siteThemeVariables } from '../features/site-theme/siteThemeVariables';
import { createDocument, withChange, withFixedContrast } from '../state/changes';

const TEXT_RATIO = 4.5;
const NON_TEXT_RATIO = 3;

/** A small seeded generator, so a failure can be repeated. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

function randomHex(random: () => number): string {
  const channel = () =>
    Math.floor(random() * 256)
      .toString(16)
      .padStart(2, '0');
  return `#${channel()}${channel()}${channel()}`;
}

function readableDesign(document: DesignDocument): DesignSystem {
  const preset = PRESETS.find(({ id }) => id === document.presetId);
  if (!preset) throw new Error('Unknown style');
  return generate(preset, withFixedContrast(document, true));
}

/** Every pair of `--ui-*` colors the app's own styles put on top of each other. */
const TEXT_PAIRS = [
  ['--ui-text', '--ui-bg'],
  ['--ui-text', '--ui-surface'],
  ['--ui-text', '--ui-sunken'],
  ['--ui-text', '--ui-danger-bg'],
  ['--ui-muted', '--ui-bg'],
  ['--ui-muted', '--ui-surface'],
  ['--ui-muted', '--ui-sunken'],
  ['--ui-danger', '--ui-bg'],
  ['--ui-danger', '--ui-surface'],
  ['--ui-danger', '--ui-danger-bg'],
  ['--ui-ok', '--ui-surface'],
  ['--ui-on-accent', '--ui-accent'],
] as const;
const NON_TEXT_PAIRS = [
  ['--ui-border-strong', '--ui-bg'],
  ['--ui-border-strong', '--ui-surface'],
  ['--ui-focus', '--ui-bg'],
  ['--ui-focus', '--ui-surface'],
  ['--ui-focus', '--ui-sunken'],
  ['--ui-danger', '--ui-danger-bg'],
] as const;

describe('site theme colors', () => {
  it('never gives an unreadable pair, for random brand colors in every style and mode', () => {
    const random = seeded(2024);
    const unreadable: string[] = [];
    for (const preset of PRESETS) {
      for (let attempt = 0; attempt < 120; attempt++) {
        const brand = randomHex(random);
        const document = withChange(
          createDocument(preset, preset.variants[0]),
          ['colors', 'brand'],
          brand,
        );
        const designSystem = readableDesign(document);
        for (const mode of THEME_MODES) {
          const variables = siteThemeVariables(designSystem, mode);
          const check = (pairs: readonly (readonly [string, string])[], required: number) => {
            for (const [front, back] of pairs) {
              const ratio = contrastRatio(variables[front] ?? '', variables[back] ?? '');
              if (ratio < required)
                unreadable.push(
                  `${preset.id} ${brand} ${mode} ${front} on ${back}: ${ratio.toFixed(2)}`,
                );
            }
          };
          check(TEXT_PAIRS, TEXT_RATIO);
          check(NON_TEXT_PAIRS, NON_TEXT_RATIO);
        }
      }
    }
    expect(unreadable).toEqual([]);
  }, 60_000);

  it('caps the radius and leaves out type size, spacing and density', () => {
    const [preset] = PRESETS;
    if (!preset) throw new Error('No presets available');
    const variables = siteThemeVariables(
      readableDesign(createDocument(preset, preset.variants[0])),
      'light',
    );
    expect(Number.parseFloat(variables['--ui-radius'] ?? '99')).toBeLessThanOrEqual(12);
    expect(Object.keys(variables).filter((name) => !name.startsWith('--ui-'))).toEqual([]);
    expect(Object.keys(variables).filter((name) => /size|space|density|height/.test(name))).toEqual(
      [],
    );
  });
});

const root = () => window.document.documentElement;

async function openEditor() {
  const user = userEvent.setup();
  render(<App />);
  const [first] = await screen.findAllByRole('button', {
    name: new RegExp(`^${PRESETS[0]?.name}, `),
  });
  if (!first) throw new Error('No style card');
  await user.click(first);
  return user;
}

afterEach(() => {
  vi.restoreAllMocks();
  root().removeAttribute('style');
});

describe('site theme switch', () => {
  it('matches the design by default, remembers Neutral, and removes every variable', async () => {
    const user = await openEditor();
    expect(root().style.getPropertyValue('--ui-accent')).not.toBe('');
    expect(root().style.getPropertyValue('--ui-radius')).not.toBe('');

    await user.click(screen.getByRole('radio', { name: 'Neutral' }));
    expect(root().getAttribute('style') ?? '').not.toContain('--ui-');
    expect(localStorage.getItem('dsg:site-theme')).toBe('neutral');
  });

  it('opens in Neutral when that was chosen before', async () => {
    localStorage.setItem('dsg:site-theme', 'neutral');
    await openEditor();
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Neutral' }).checked).toBe(true);
    expect(root().getAttribute('style') ?? '').not.toContain('--ui-');
  });

  it('still works when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const user = await openEditor();
    await user.click(screen.getByRole('radio', { name: 'Neutral' }));
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Neutral' }).checked).toBe(true);
  });

  it('leaves the gallery neutral after going back', async () => {
    const user = await openEditor();
    expect(root().style.getPropertyValue('--ui-accent')).not.toBe('');
    await user.click(screen.getByRole('button', { name: /gallery/i }));
    expect(root().getAttribute('style') ?? '').not.toContain('--ui-');
    expect(root().style.colorScheme).toBe('');
  });

  it('follows the visitor light or dark setting while the page is open', async () => {
    let listener: () => void = () => undefined;
    let dark = false;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      () =>
        ({
          get matches() {
            return dark;
          },
          addEventListener: (_type: string, callback: () => void) => {
            listener = callback;
          },
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
    await openEditor();
    const light = root().style.getPropertyValue('--ui-bg');
    expect(root().style.colorScheme).toBe('light');
    dark = true;
    act(() => listener());
    expect(root().style.colorScheme).toBe('dark');
    expect(root().style.getPropertyValue('--ui-bg')).not.toBe(light);
  });
});
