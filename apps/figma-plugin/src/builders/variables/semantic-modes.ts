import type { ThemeMode } from '@dsg/core';
import type { ModeTarget } from '../../context';
import { addNote, type Run } from '../../report';
import { ensureCollection, ensureMode, type VariableIndex } from './variable-index';

export interface SemanticModes {
  modes: Record<ThemeMode, ModeTarget>;
  singleMode: boolean;
}

/**
 * Normal case: one "Semantic" collection with Light and Dark modes.
 * Single-mode plans: "Semantic Light" and "Semantic Dark" collections, one mode each.
 */
export function ensureSemanticModes(index: VariableIndex, run: Run): SemanticModes {
  const main = ensureCollection(index, run, 'semantic', 'Semantic', 'Light');
  const lightId = main.modes.find((mode) => mode.name === 'Light')?.modeId ?? main.defaultModeId;
  const existingDark = index.collections.get('semantic-dark');

  if (!existingDark) {
    const darkId = ensureMode(main, 'Dark');
    if (darkId) {
      return {
        modes: {
          light: { collection: main, modeId: lightId },
          dark: { collection: main, modeId: darkId },
        },
        singleMode: false,
      };
    }
  }

  if (main.name === 'Semantic') main.name = 'Semantic Light';
  const dark =
    existingDark ?? ensureCollection(index, run, 'semantic-dark', 'Semantic Dark', 'Dark');
  run.seen.add('semantic-dark');
  addNote(
    run,
    'Your Figma plan allows one mode per collection, so Light and Dark are separate collections ("Semantic Light" and "Semantic Dark"). Components use the Light colors.',
  );
  return {
    modes: {
      light: { collection: main, modeId: lightId },
      dark: { collection: dark, modeId: dark.defaultModeId },
    },
    singleMode: true,
  };
}
