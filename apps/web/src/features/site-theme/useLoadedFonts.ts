import { useEffect, useState } from 'react';

const RETRY_DELAYS_MS = [0, 250, 750, 1500, 3000];

/** `fonts.load` finds nothing until the font's stylesheet has arrived, so it is asked again a few times. */
async function waitForFont(name: string, isCancelled: () => boolean): Promise<boolean> {
  for (const delay of RETRY_DELAYS_MS) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (isCancelled()) return false;
    try {
      const faces = await document.fonts.load(`16px "${name}"`);
      if (faces.length > 0) return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Which of these font names are ready to use. A font that never loads, or a browser without the
 * font loading API, is never reported, so the app keeps its own font and its layout does not jump.
 */
export function useLoadedFonts(names: readonly string[]): ReadonlySet<string> {
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const key = names.join('\n');
  useEffect(() => {
    if (!document.fonts?.load) return;
    let cancelled = false;
    for (const name of key ? key.split('\n') : []) {
      waitForFont(name, () => cancelled).then((ready) => {
        if (ready && !cancelled) setLoaded((before) => new Set(before).add(name));
      });
    }
    return () => {
      cancelled = true;
    };
  }, [key]);
  return loaded;
}
