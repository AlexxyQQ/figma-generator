import type { DesignContext } from '../../context';
import { need } from '../../typed';

/** Components are drawn with the Light colors, so their variables are looked up here. */
export const colorOf = (ctx: DesignContext, role: string): Variable =>
  need(ctx.tokens.color.light, role, 'semantic color');
export const spaceOf = (ctx: DesignContext, name: string): Variable =>
  need(ctx.tokens.space, name, 'spacing');
export const radiusOf = (ctx: DesignContext, name: string): Variable =>
  need(ctx.tokens.radius, name, 'radius');
export const textStyleOf = (ctx: DesignContext, name: string): TextStyle =>
  need(ctx.styles.text, name, 'text style');

export function pick<T>(table: Record<string, T>, key: string | undefined, what: string): T {
  const value = key === undefined ? undefined : table[key];
  if (value === undefined) throw new Error(`No ${what} is defined for "${key}".`);
  return value;
}
