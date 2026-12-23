import { useCallback, useEffect, useState } from 'react';

export type CodeExporters = typeof import('@dsg/exporters/code');

export type CodeExportersState =
  { status: 'loading' } | { status: 'ready'; code: CodeExporters } | { status: 'failed' };

/** The code exporters are a separate chunk, fetched when the dialog opens instead of at page load. */
export function useCodeExporters(): { state: CodeExportersState; retry: () => void } {
  const [state, setState] = useState<CodeExportersState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new attempt is the reason to run again
  useEffect(() => {
    let current = true;
    setState({ status: 'loading' });
    import('@dsg/exporters/code').then(
      (code) => current && setState({ status: 'ready', code }),
      () => current && setState({ status: 'failed' }),
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { state, retry };
}
