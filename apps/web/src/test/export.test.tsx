import { type DesignSystem, DOCUMENT_VERSION, generate } from '@dsg/core';
import * as codeExporters from '@dsg/exporters/code';
import { PRESETS } from '@dsg/presets';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExportDialog } from '../features/export/ExportDialog';
import { forgetExportChoice } from '../features/export/exportChoice';
import { controlFits, OPTION_CONTROLS, TARGET_DESCRIPTIONS } from '../features/export/targetInfo';

vi.mock('@dsg/exporters/code', async (importOriginal) => {
  const real = await importOriginal<typeof import('@dsg/exporters/code')>();
  return { ...real, zipFiles: vi.fn(real.zipFiles) };
});

const preset = PRESETS[0];
if (!preset) throw new Error('No presets available');

function system(name = 'Export test'): DesignSystem {
  return generate(preset as NonNullable<typeof preset>, {
    schemaVersion: DOCUMENT_VERSION,
    name,
    presetId: (preset as NonNullable<typeof preset>).id,
    variantId: 'default',
    presetVersion: 1,
    changes: {},
  });
}

const downloads: { name: string; blob: Blob }[] = [];

beforeEach(() => {
  forgetExportChoice();
  downloads.length = 0;
  let blob: Blob | undefined;
  URL.createObjectURL = (object) => {
    blob = object as Blob;
    return 'blob:test';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    if (blob) downloads.push({ name: this.download, blob });
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(codeExporters.zipFiles).mockClear();
});

async function openDialog(designSystem = system()) {
  const user = userEvent.setup();
  render(<ExportDialog designSystem={designSystem} onClose={() => {}} />);
  await screen.findByRole('option', { name: 'CSS' });
  return user;
}

const pick = (user: ReturnType<typeof userEvent.setup>, label: string) =>
  user.selectOptions(screen.getByLabelText('Export to'), label);

const labelOf = (id: string) =>
  codeExporters.EXPORT_TARGETS.find((target) => target.id === id)?.label ?? id;

const shownFiles = () =>
  within(screen.getByRole('navigation', { name: 'Files' }))
    .getAllByRole('button')
    .map((button) => button.textContent ?? '');

const shownCode = () => screen.getByRole('region', { name: /^Contents of / }).textContent ?? '';

describe('export dialog', () => {
  it.each(codeExporters.EXPORT_TARGETS)(
    'describes $label and has a control for each option',
    ({ id, defaultOptions }) => {
      expect(TARGET_DESCRIPTIONS[id]).toBeTruthy();
      for (const [name, value] of Object.entries(defaultOptions)) {
        const control = OPTION_CONTROLS[name];
        expect(control && controlFits(control, value), name).toBe(true);
      }
    },
  );

  it('starts on Figma, then lists every registered target', async () => {
    await openDialog();
    const labels = screen.getAllByRole('option').map((option) => option.textContent);
    expect(labels).toEqual([
      'Figma',
      ...codeExporters.EXPORT_TARGETS.map((target) => target.label),
    ]);
    expect(screen.getByRole('button', { name: 'Copy for Figma' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download file' })).toBeTruthy();
  });

  it.each(codeExporters.EXPORT_TARGETS.map((target) => [target.label, target.id]))(
    'shows the files of %s and opens the code first, not the readme',
    async (label) => {
      const user = await openDialog();
      await pick(user, label as string);
      expect(shownFiles().length).toBeGreaterThan(0);
      const selected = screen.getByRole('button', { current: true });
      expect(selected.textContent).not.toMatch(/readme/i);
      expect(shownCode().length).toBeGreaterThan(0);
    },
  );

  it('changes the output when an option changes, and remembers it', async () => {
    const user = await openDialog();
    await pick(user, 'CSS');
    expect(shownCode()).toMatch(/rem/);
    await user.click(screen.getByLabelText('px'));
    expect(shownCode()).not.toMatch(/\d rem/);
    expect(shownCode()).toMatch(/px/);
  });

  it('does not show controls for options it does not know', async () => {
    const user = await openDialog();
    await pick(user, labelOf('tokens'));
    expect(screen.queryByRole('group', { name: /unit/i })).toBeNull();
  });

  it('remembers the last target when it opens again', async () => {
    const user = await openDialog();
    await pick(user, labelOf('tailwind'));
    render(<ExportDialog designSystem={system()} onClose={() => {}} />);
    const selects = await screen.findAllByLabelText('Export to');
    expect((selects[1] as HTMLSelectElement).value).toBe('tailwind');
  });

  it('zips exactly the files it shows, in a folder named after the design', async () => {
    const user = await openDialog(system('My Brand'));
    await pick(user, 'CSS');
    const shown = shownFiles();
    await user.click(screen.getByRole('button', { name: 'Download .zip' }));
    const [files, folder] = vi.mocked(codeExporters.zipFiles).mock.calls[0] ?? [];
    expect(files?.map((file) => file.path.split('/').pop())).toEqual(shown);
    expect(folder).toBe('My Brand');
    expect(downloads.map((download) => download.name)).toEqual(['My-Brand.zip']);
    expect(await screen.findByText(/Downloaded My-Brand\.zip with \d+ files?\./)).toBeTruthy();
  });

  it('gives a safe file name to a hostile design name', async () => {
    const user = await openDialog(system('../../etc/passwd"; rm -rf <script>'));
    await pick(user, 'CSS');
    await user.click(screen.getByRole('button', { name: 'Download .zip' }));
    const name = downloads[0]?.name ?? '';
    expect(name).toMatch(/^[\w.-]+\.zip$/);
    expect(name).not.toContain('..');
  });

  it('offers the file text when the clipboard is refused', async () => {
    const user = await openDialog();
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await pick(user, 'CSS');
    await user.click(screen.getByRole('button', { name: 'Copy file' }));
    const fallback = (await screen.findByLabelText('Text to copy')) as HTMLTextAreaElement;
    expect(fallback.value).toBe(writeText.mock.calls[0]?.[0]);
  });

  it('copies the selected file and says so', async () => {
    const user = await openDialog();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await pick(user, 'CSS');
    await user.click(screen.getByRole('button', { name: 'Copy file' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('--'));
    expect(await screen.findByText('Copied to the clipboard.')).toBeTruthy();
  });

  it('shows only the start of a very large file but copies all of it', async () => {
    const user = await openDialog();
    const huge = 'x'.repeat(400_000);
    const css = codeExporters.EXPORT_TARGETS.find((target) => target.id === 'css');
    if (!css) throw new Error('No css target');
    vi.spyOn(css, 'build').mockReturnValue([{ path: 'big.css', content: huge }]);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await pick(user, 'CSS');
    expect(shownCode().length).toBeLessThan(100_000);
    expect(screen.getByText(/Showing the first/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Copy file' }));
    expect(writeText.mock.calls[0]?.[0]).toBe(huge);
  });

  it('shows a message instead of crashing when a build fails', async () => {
    const user = await openDialog();
    const css = codeExporters.EXPORT_TARGETS.find((target) => target.id === 'css');
    vi.spyOn(css as NonNullable<typeof css>, 'build').mockImplementation(() => {
      throw new Error('boom');
    });
    await pick(user, 'CSS');
    expect(screen.getByRole('alert').textContent).toMatch(/could not build/i);
    expect(screen.getByLabelText('Export to')).toBeTruthy();
  });

  it('can be used with the keyboard alone', async () => {
    const user = await openDialog();
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('Export to'));
    await user.selectOptions(screen.getByLabelText('Export to'), labelOf('css'));
    const files = within(screen.getByRole('navigation', { name: 'Files' })).getAllByRole('button');
    const other = files.find((button) => button.getAttribute('aria-current') !== 'true');
    other?.focus();
    await user.keyboard('{Enter}');
    expect(other?.getAttribute('aria-current')).toBe('true');
    await user.tab();
    expect(document.activeElement?.textContent).toBe('Copy file');
    await user.tab();
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Contents of /);
  });

  it('works when React runs effects twice', async () => {
    render(
      <StrictMode>
        <ExportDialog designSystem={system()} onClose={() => {}} />
      </StrictMode>,
    );
    expect(await screen.findByRole('option', { name: 'CSS' })).toBeTruthy();
  });
});

describe('when the code exporters cannot load', () => {
  it('keeps Figma working, then loads after a retry', async () => {
    vi.resetModules();
    vi.doMock('@dsg/exporters/code', () => {
      throw new Error('network');
    });
    const user = userEvent.setup();
    render(<ExportDialog designSystem={system()} onClose={() => {}} />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/could not load/i);
    expect(screen.getByRole('button', { name: 'Copy for Figma' })).toBeTruthy();
    vi.doUnmock('@dsg/exporters/code');
    vi.resetModules();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('option', { name: 'CSS' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
