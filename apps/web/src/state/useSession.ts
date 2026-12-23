import type { DesignDocument } from '@dsg/core';
import { useCallback, useEffect, useReducer } from 'react';
import { sessionReducer } from './history';
import { saveLastDesign } from './storage';

export function useSession(initial: DesignDocument | null) {
  const [session, dispatch] = useReducer(
    sessionReducer,
    initial,
    (document): ReturnType<typeof sessionReducer> =>
      document ? sessionReducer(null, { type: 'open', document }) : null,
  );

  useEffect(() => {
    if (session?.touched) saveLastDesign(session.present);
  }, [session?.present, session?.touched]);

  const edit = useCallback(
    (change: (document: DesignDocument) => DesignDocument, mergeKey?: string) =>
      dispatch({ type: 'edit', change, mergeKey, at: Date.now() }),
    [],
  );

  return {
    document: session?.present ?? null,
    canUndo: (session?.past.length ?? 0) > 0,
    canRedo: (session?.future.length ?? 0) > 0,
    open: useCallback((document: DesignDocument) => dispatch({ type: 'open', document }), []),
    close: useCallback(() => dispatch({ type: 'close' }), []),
    undo: useCallback(() => dispatch({ type: 'undo' }), []),
    redo: useCallback(() => dispatch({ type: 'redo' }), []),
    edit,
  };
}

export type SessionApi = ReturnType<typeof useSession>;
