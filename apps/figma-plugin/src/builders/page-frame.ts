import type { DesignContext } from '../context';
import { resetAutoLayout } from '../nodes/auto-layout';
import { setFill } from '../nodes/bind';
import { ensureFrame, findChild, isFrame } from '../nodes/ensure';
import { need } from '../typed';
import { type DesignPages, frameTitle, type PageName } from './pages';

const FRAME_PADDING = 64;
const FRAME_GAP = 64;
const SHARED_PAGE_SPACING = 200;

export function ensurePageFrame(ctx: DesignContext, pages: DesignPages, name: PageName): FrameNode {
  const { page, ownPage } = pages[name];
  const isNew = !findChild(page, name, isFrame);
  const frame = ensureFrame(page, name, ctx.run);
  if (isNew) {
    frame.name = frameTitle(name, ownPage);
    if (!ownPage) frame.x = rightEdge(page, frame);
  }
  resetAutoLayout(frame, { direction: 'VERTICAL' });
  frame.paddingLeft = FRAME_PADDING;
  frame.paddingRight = FRAME_PADDING;
  frame.paddingTop = FRAME_PADDING;
  frame.paddingBottom = FRAME_PADDING;
  frame.itemSpacing = FRAME_GAP;
  setFill(frame, need(ctx.tokens.color.light, 'background', 'semantic color'));
  return frame;
}

function rightEdge(page: ChildrenMixin, except: SceneNode): number {
  const others = page.children.filter((child) => child !== except);
  if (others.length === 0) return 0;
  return Math.max(...others.map((child) => child.x + child.width)) + SHARED_PAGE_SPACING;
}
