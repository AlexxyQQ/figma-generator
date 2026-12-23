import { describe, expect, it } from 'vitest';
import { byKey, keyOf, nodesOfType, runPlugin, setup, snapshotCounts } from './testing/scenario';

describe('pages', () => {
  it('makes Cover, Foundations and Components pages', async () => {
    const fake = setup();
    await runPlugin();
    const pages = fake.root.children.map((page) => page.name);
    expect(pages).toEqual(['Page 1', 'Cover', 'Foundations', 'Components']);
    for (const name of ['cover', 'foundations', 'components']) {
      const page = byKey(fake.root.children, `page:${name}`);
      expect(page.children.some((child) => keyOf(child) === name)).toBe(true);
    }
  });

  it('puts color swatches on Foundations bound to variables', async () => {
    const fake = setup();
    await runPlugin();
    const swatch = byKey(nodesOfType(fake, 'RECTANGLE'), 'foundations/primitives/brand/600/swatch');
    const bound = (swatch.fills[0] as { boundVariables: { color: { id: string } } }).boundVariables
      .color.id;
    expect(byKey(fake.variableList, 'primitive:brand/600').id).toBe(bound);
  });
});

describe('a plan that limits pages', () => {
  it('puts everything on the current page in named sections and says so', async () => {
    const fake = setup({ pageLimit: 1 });
    const mine = fake.createFrame();
    mine.name = 'Existing work';
    const report = await runPlugin();

    expect(fake.root.children).toHaveLength(1);
    const names = nodesOfType(fake, 'FRAME')
      .filter((frame) => frame.parent === fake.currentPage)
      .map((frame) => frame.name);
    expect(names).toEqual([
      'Design System / Cover',
      'Design System / Foundations',
      'Design System / Components',
    ]);
    expect(mine.parent).toBe(fake.currentPage);
    expect(report.notes.join(' ')).toContain('limits the number of pages');
  });

  it('uses the pages it can get and shares the current one for the rest', async () => {
    const fake = setup({ pageLimit: 3 });
    const report = await runPlugin();

    expect(fake.root.children.map((page) => page.name)).toEqual(['Page 1', 'Cover', 'Foundations']);
    const frameOn = (page: string, key: string) =>
      byKey(fake.root.children.find((each) => each.name === page)?.children ?? [], key);
    expect(frameOn('Cover', 'cover').name).toBe('Cover');
    expect(frameOn('Foundations', 'foundations').name).toBe('Foundations');
    expect(frameOn('Page 1', 'components').name).toBe('Design System / Components');
    const note = report.notes.find((text) => text.includes('limits the number of pages'));
    expect(note).toContain('Components on "Page 1"');
    expect(note).not.toContain('Foundations on');
  });

  it.each([1, 2, 3])(
    'finds its content again from another page with a limit of %i',
    async (limit) => {
      const fake = setup({ pageLimit: limit });
      await runPlugin();
      const before = snapshotCounts(fake);
      fake.currentPage = fake.root.children.at(-1) ?? fake.currentPage;
      await runPlugin();
      expect(snapshotCounts(fake)).toEqual(before);
    },
  );

  it('places the sections side by side without overlapping', async () => {
    const fake = setup({ pageLimit: 1 });
    await runPlugin();
    const sections = ['cover', 'foundations', 'components'].map((key) =>
      byKey(fake.currentPage.children, key),
    );
    expect(sections[1]?.x).toBeGreaterThan((sections[0]?.x ?? 0) + (sections[0]?.width ?? 0));
    expect(sections[2]?.x).toBeGreaterThan((sections[1]?.x ?? 0) + (sections[1]?.width ?? 0));
  });

  it('does not duplicate anything when run again', async () => {
    const fake = setup({ pageLimit: 1 });
    await runPlugin();
    const before = snapshotCounts(fake);
    await runPlugin();
    expect(snapshotCounts(fake)).toEqual(before);
  });
});
