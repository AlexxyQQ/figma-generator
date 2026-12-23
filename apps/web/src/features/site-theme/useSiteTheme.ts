import { type DesignDocument, type DesignSystem, generate, type Preset } from '@dsg/core';
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { withFixedContrast } from '../../state/changes';
import { loadSiteThemeChoice, type SiteThemeChoice, saveSiteThemeChoice } from './siteThemeChoice';
import { siteFontNames, siteThemeVariables } from './siteThemeVariables';
import { useLoadedFonts } from './useLoadedFonts';
import { useVisitorScheme } from './useVisitorScheme';

interface Design {
  preset: Preset;
  designSystem: DesignSystem;
}

/** The app is always built from a design whose text colors are fixed, whatever the user chose. */
function readableDesign({ preset, designSystem }: Design, document: DesignDocument) {
  if (document.changes.fixContrast) return designSystem;
  try {
    return generate(preset, withFixedContrast(document, true));
  } catch {
    return null;
  }
}

function applyToPage(variables: Record<string, string>, scheme: string): () => void {
  const root = window.document.documentElement;
  for (const [name, value] of Object.entries(variables)) root.style.setProperty(name, value);
  root.style.colorScheme = scheme;
  return () => {
    for (const name of Object.keys(variables)) root.style.removeProperty(name);
    root.style.removeProperty('color-scheme');
  };
}

/**
 * Lets the editor take on the design being edited. The variables are set on the page while the
 * editor is open and removed when it closes, so the gallery stays neutral. Pass null to stay neutral.
 */
export function useSiteTheme(design: Design | null, document: DesignDocument) {
  const [choice, setChoice] = useState<SiteThemeChoice>(loadSiteThemeChoice);
  const scheme = useVisitorScheme();
  // Building a design with fixed colors takes a few milliseconds, so a color drag does it after the
  // controls and the preview have been drawn.
  const lateDesign = useDeferredValue(design);
  const lateDocument = useDeferredValue(document);
  const active = choice === 'match' ? lateDesign : null;
  const designSystem = useMemo(
    () => (active ? readableDesign(active, lateDocument) : null),
    [active, lateDocument],
  );
  const colors = useMemo(
    () => (designSystem ? siteThemeVariables(designSystem, scheme) : {}),
    [designSystem, scheme],
  );
  const fontNames = useMemo(
    () => (designSystem ? siteFontNames(designSystem) : {}),
    [designSystem],
  );
  const loaded = useLoadedFonts(Object.values(fontNames));

  const variables = useMemo(() => {
    const ready = Object.entries(colors).filter(([name]) => {
      const font = fontNames[name];
      return font === undefined || loaded.has(font);
    });
    return Object.fromEntries(ready);
  }, [colors, fontNames, loaded]);

  useEffect(
    () => (Object.keys(variables).length > 0 ? applyToPage(variables, scheme) : undefined),
    [variables, scheme],
  );

  const choose = useCallback((next: SiteThemeChoice) => {
    setChoice(next);
    saveSiteThemeChoice(next);
  }, []);
  return { choice, choose };
}
