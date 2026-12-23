/** `src/useBreakpoint.ts`. It reads only `breakpoints` from the generated tokens. */
export const USE_BREAKPOINT = `import { useSyncExternalStore } from 'react';
import { breakpoints } from './tokens';

export type BreakpointId = (typeof breakpoints)[number]['id'];

const query = (minWidth: number) => \`(min-width: \${minWidth}px)\`;

function subscribe(notify: () => void) {
  const lists = breakpoints.map(({ minWidth }) => window.matchMedia(query(minWidth)));
  for (const list of lists) list.addEventListener('change', notify);
  return () => {
    for (const list of lists) list.removeEventListener('change', notify);
  };
}

function current(): BreakpointId {
  const fitting = breakpoints.filter(({ minWidth }) => window.matchMedia(query(minWidth)).matches);
  return (fitting.at(-1) ?? breakpoints[0]).id;
}

/** The id of the widest breakpoint that fits the window. It updates when the window is resized. */
export function useBreakpoint(): BreakpointId {
  return useSyncExternalStore(subscribe, current, () => breakpoints[0].id);
}
`;
