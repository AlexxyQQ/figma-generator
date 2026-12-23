export const FIGMA_TARGET = 'figma';

type Options = Record<string, unknown>;

interface Choice {
  target: string;
  optionsByTarget: Record<string, Options>;
}

const fresh = (): Choice => ({ target: FIGMA_TARGET, optionsByTarget: {} });

/** Kept in memory only, so reopening the dialog remembers the last choice until the page reloads. */
let choice = fresh();

export const rememberedTarget = (): string => choice.target;

export const rememberedOptions = (targetId: string): Options =>
  choice.optionsByTarget[targetId] ?? {};

export function rememberTarget(target: string): void {
  choice = { ...choice, target };
}

export function rememberOptions(targetId: string, options: Options): void {
  choice = { ...choice, optionsByTarget: { ...choice.optionsByTarget, [targetId]: options } };
}

export function forgetExportChoice(): void {
  choice = fresh();
}
