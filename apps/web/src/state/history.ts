import type { DesignDocument } from '@dsg/core';

/** Edits with the same key that arrive this close together count as one undo step. */
const MERGE_WINDOW_MS = 800;
const MAX_UNDO_STEPS = 100;

interface Session {
  past: DesignDocument[];
  present: DesignDocument;
  future: DesignDocument[];
  mergeKey: string | null;
  lastEditAt: number;
  /** False until the user changes something, so opening a link never overwrites their saved design. */
  touched: boolean;
}

export type SessionState = Session | null;

export type SessionAction =
  | { type: 'open'; document: DesignDocument }
  | { type: 'close' }
  | {
      type: 'edit';
      change: (document: DesignDocument) => DesignDocument;
      mergeKey?: string;
      at: number;
    }
  | { type: 'undo' }
  | { type: 'redo' };

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  if (action.type === 'open') {
    return {
      past: [],
      present: action.document,
      future: [],
      mergeKey: null,
      lastEditAt: 0,
      touched: false,
    };
  }
  if (action.type === 'close' || !state) return null;

  switch (action.type) {
    case 'edit': {
      const next = action.change(state.present);
      if (JSON.stringify(next) === JSON.stringify(state.present)) return state;
      const merges =
        action.mergeKey !== undefined &&
        action.mergeKey === state.mergeKey &&
        action.at - state.lastEditAt < MERGE_WINDOW_MS;
      return {
        past: merges ? state.past : [...state.past, state.present].slice(-MAX_UNDO_STEPS),
        present: next,
        future: [],
        mergeKey: action.mergeKey ?? null,
        lastEditAt: action.at,
        touched: true,
      };
    }
    case 'undo': {
      const previous = state.past.at(-1);
      if (!previous) return state;
      return {
        ...state,
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        mergeKey: null,
        touched: true,
      };
    }
    case 'redo': {
      const [next, ...rest] = state.future;
      if (!next) return state;
      return {
        ...state,
        past: [...state.past, state.present],
        present: next,
        future: rest,
        mergeKey: null,
        touched: true,
      };
    }
  }
}
