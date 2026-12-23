import { keyOf, sectionsOn, tagKey, tagSections } from '../keys';
import { addNote, type Run } from '../report';

export type PageName = 'cover' | 'foundations' | 'components';

interface Surface {
  page: PageNode;
  /** False when the plan ran out of pages, so this content shares a page with something else. */
  ownPage: boolean;
}

export type DesignPages = Record<PageName, Surface>;

const PAGE_TITLES: Record<PageName, string> = {
  cover: 'Cover',
  foundations: 'Foundations',
  components: 'Components',
};

/**
 * Finds or makes the place for each page's content. Plans that limit pages may allow some of them
 * and refuse the rest, so this is decided one page at a time.
 */
export async function ensurePages(run: Run): Promise<DesignPages> {
  const surfaces = {} as DesignPages;
  for (const name of Object.keys(PAGE_TITLES) as PageName[]) {
    const surface = findSurface(name, run) ?? createSurface(name, run);
    await surface.page.loadAsync();
    surfaces[name] = surface;
  }
  addSharedPageNote(surfaces, run);
  return surfaces;
}

/** Looks where an earlier run put this content, even if the user has another page open now. */
function findSurface(name: PageName, run: Run): Surface | undefined {
  const pages = figma.root.children;
  const own = pages.find((page) => keyOf(page) === `page:${name}`);
  if (own) {
    run.report.updated += 1;
    return { page: own, ownPage: true };
  }
  const shared = pages.find((page) => sectionsOn(page).includes(name));
  return shared && { page: shared, ownPage: false };
}

function createSurface(name: PageName, run: Run): Surface {
  try {
    const page = figma.createPage();
    page.name = PAGE_TITLES[name];
    tagKey(page, `page:${name}`);
    run.report.created += 1;
    return { page, ownPage: true };
  } catch {
    const page = figma.currentPage;
    tagSections(page, [...sectionsOn(page), name]);
    return { page, ownPage: false };
  }
}

function addSharedPageNote(surfaces: DesignPages, run: Run): void {
  const shared = (Object.keys(surfaces) as PageName[]).filter((name) => !surfaces[name].ownPage);
  if (shared.length === 0) return;
  const places = shared.map((name) => `${PAGE_TITLES[name]} on "${surfaces[name].page.name}"`);
  addNote(
    run,
    `Your Figma plan limits the number of pages, so some content shares a page: ${places.join(', ')}.`,
  );
}

export function frameTitle(name: PageName, ownPage: boolean): string {
  return ownPage ? PAGE_TITLES[name] : `Design System / ${PAGE_TITLES[name]}`;
}
