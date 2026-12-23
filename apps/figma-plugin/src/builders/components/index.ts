import type { DesignContext } from '../../context';
import { pruneStale } from '../../nodes/ensure';
import { docFrame, docText } from '../foundations/doc';
import { ensurePageFrame } from '../page-frame';
import type { DesignPages } from '../pages';
import { badgeBlueprint } from './badge';
import { buttonBlueprint } from './button';
import { buildCard } from './card';
import { checkboxBlueprint } from './checkbox';
import { ensureComponentSet, type SetBlueprint } from './component-set';
import { inputBlueprint } from './input';

type SectionBuilder = (section: FrameNode) => Promise<unknown>;

export async function buildComponents(ctx: DesignContext, pages: DesignPages): Promise<void> {
  const frame = ensurePageFrame(ctx, pages, 'components');
  const fromBlueprint =
    (blueprint: SetBlueprint): SectionBuilder =>
    (section) =>
      ensureComponentSet(section, blueprint, ctx.run);
  const sections: [string, string, SectionBuilder][] = [
    ['button', 'Button', fromBlueprint(buttonBlueprint(ctx))],
    ['input', 'Input', fromBlueprint(inputBlueprint(ctx))],
    ['checkbox', 'Checkbox', fromBlueprint(checkboxBlueprint(ctx))],
    ['card', 'Card', (section) => buildCard(section, ctx)],
    ['badge', 'Badge', fromBlueprint(badgeBlueprint(ctx))],
  ];
  for (const [id, title, build] of sections) {
    ctx.run.step(`Building ${title}`);
    const section = docFrame(frame, `components/${id}`, ctx, 'VERTICAL', 24);
    await docText(section, `components/${id}/title`, ctx, title, 'headingMd');
    await build(section);
  }
  // Only the documentation around components is cleaned up. The components themselves (keys starting
  // with "component:") stay, because designs may use them.
  pruneStale(frame, 'components/', ctx.run);
}
