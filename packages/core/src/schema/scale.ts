import * as z from 'zod';

/**
 * A style's own steps, in order. An array because JavaScript reorders object keys that look like
 * whole numbers, so a scale named 16, 8, 4 would lose its order.
 */
export function scaleSchema<T extends z.ZodType>(value: T) {
  return z.object({
    steps: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), value })).min(1),
  });
}

export interface ScaleStep<T> {
  id: string;
  label: string;
  value: T;
}

export interface Scale<T> {
  steps: ScaleStep<T>[];
}

/** Every role must point at a step that exists, so nothing downstream has to handle a gap. */
export function checkRoles(
  roles: Record<string, string>,
  steps: readonly { id: string }[],
  context: z.core.$RefinementCtx,
): void {
  const ids = new Set(steps.map((step) => step.id));
  if (ids.size !== steps.length) {
    context.addIssue({ code: 'custom', message: 'Step ids must be unique' });
  }
  for (const [role, id] of Object.entries(roles)) {
    if (ids.has(id)) continue;
    context.addIssue({ code: 'custom', message: `Role "${role}" points at missing step "${id}"` });
  }
}
