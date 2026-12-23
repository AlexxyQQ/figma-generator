import { z } from 'zod';
import { CORNER_OPTIONS, DENSITY_OPTIONS, PALETTE_NAMES, SHADOW_OPTIONS } from './names';
import { hexSchema } from './values';

/** Everything a user can change. Every field is optional: a missing field means "use the variant". */
export const changesSchema = z.strictObject({
  colors: z.partialRecord(z.enum(PALETTE_NAMES), hexSchema).optional(),
  headingFont: z.string().min(1).max(100).optional(),
  bodyFont: z.string().min(1).max(100).optional(),
  corners: z.enum(CORNER_OPTIONS).optional(),
  density: z.enum(DENSITY_OPTIONS).optional(),
  shadows: z.enum(SHADOW_OPTIONS).optional(),
  /** When true, failing text colors move to the nearest shade that passes. */
  fixContrast: z.boolean().optional(),
});

/** What we save and share: the chosen style and variant plus the user's changes, never the generated output. */
export const designDocumentSchema = z.strictObject({
  schemaVersion: z.literal(1),
  name: z.string().min(1).max(100),
  presetId: z.string().min(1),
  variantId: z.string().min(1),
  /** Not used yet. Kept so a later version can tell which edition of a style a design was made with. */
  presetVersion: z.number().int().positive(),
  changes: changesSchema,
});

export type Changes = z.infer<typeof changesSchema>;
export type DesignDocument = z.infer<typeof designDocumentSchema>;
