import { useEffect } from 'react';

/** Fields people type in. Radios, checkboxes and selects have no undo of their own. */
const TEXT_FIELDS = 'textarea, input:not([type]), input[type=text], input[type=search]';

/** Ctrl or Cmd + Z to undo, with Shift (or Ctrl + Y) to redo. Text fields keep their own undo. */
export function useUndoShortcuts(undo: () => void, redo: () => void): void {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && target.matches(TEXT_FIELDS)) return;
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) undo();
      else if ((key === 'z' && event.shiftKey) || key === 'y') redo();
      else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);
}
