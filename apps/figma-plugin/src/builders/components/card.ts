import { COMPONENT_TEXT } from '@dsg/core/component-looks';
import type { DesignContext } from '../../context';
import { resetAutoLayout } from '../../nodes/auto-layout';
import { bindNumber, setBorder, setFill } from '../../nodes/bind';
import { ensureText } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import { ensureStandalone, linkTextProperties, type TextProperty } from './component-set';
import { colorOf, radiusOf, spaceOf, textStyleOf } from './tokens';

const CARD_WIDTH = 320;

const TEXT_PROPERTIES: TextProperty[] = [
  { name: 'Title', defaultValue: 'Card title', layerKey: 'title' },
  { name: 'Body', defaultValue: 'Supporting text that explains the card.', layerKey: 'body' },
];

export async function buildCard(parent: ChildrenMixin, ctx: DesignContext): Promise<ComponentNode> {
  const card = ensureStandalone(parent, 'component:card', 'Card', ctx.run);
  const { cardPadding, cardRadius, cardShadow, cardBorder } = ctx.designSystem.components;

  resetAutoLayout(card, { direction: 'VERTICAL' });
  card.resize(CARD_WIDTH, 120);
  card.primaryAxisSizingMode = 'AUTO';
  card.counterAxisSizingMode = 'FIXED';
  const padding = spaceOf(ctx, cardPadding);
  for (const side of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'] as const) {
    bindNumber(card, side, padding);
  }
  bindNumber(card, 'itemSpacing', spaceOf(ctx, 'sm'));
  bindNumber(card, 'cornerRadius', radiusOf(ctx, cardRadius));
  setFill(card, colorOf(ctx, 'surfaceRaised'));
  setBorder(card, cardBorder ? colorOf(ctx, 'border') : undefined, ctx.tokens.borderWidth);
  await card.setEffectStyleIdAsync(ctx.styles.shadow.get(cardShadow)?.id ?? '');

  const title = ensureText(card, 'title', ctx.run, 'Card title');
  await styleText(title, textStyleOf(ctx, COMPONENT_TEXT.cardTitle), colorOf(ctx, 'text'));
  title.layoutSizingHorizontal = 'FILL';
  const body = ensureText(card, 'body', ctx.run, 'Supporting text that explains the card.');
  await styleText(body, textStyleOf(ctx, COMPONENT_TEXT.cardBody), colorOf(ctx, 'textMuted'));
  body.textAutoResize = 'HEIGHT';
  body.layoutSizingHorizontal = 'FILL';

  linkTextProperties(card, [card], TEXT_PROPERTIES);
  return card;
}
