export type SiteThemeChoice = 'match' | 'neutral';

const STORAGE_KEY = 'dsg:site-theme';

/** Storage can be blocked, so a failure just means the choice is not remembered. */
export function loadSiteThemeChoice(): SiteThemeChoice {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'neutral' ? 'neutral' : 'match';
  } catch {
    return 'match';
  }
}

export function saveSiteThemeChoice(choice: SiteThemeChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The choice still holds until the page is closed.
  }
}
