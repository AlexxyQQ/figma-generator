import * as z from 'zod';
import {
  CORNER_OPTIONS,
  DENSITY_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  PALETTE_NAMES,
  SHADOW_OPTIONS,
  SPACING_BASES,
} from './names';
import { breakpointSchema, hexSchema, textStyleSchema } from './values';

const fontNameSchema = z.string().min(1).max(100);
const stepIdSchema = z.string().min(1).max(60);
const pixelsSchema = z.number().min(0).max(9999);

const typographyChangesSchema = z.strictObject({
  /** Size of body text in pixels. The rest of the scale moves with it. */
  baseSize: z.number().min(14).max(20).optional(),
  /** Growth from one heading size to the next. Until it is set, the style keeps its own scale. */
  ratio: z.number().min(1.125).max(1.5).optional(),
  headingWeight: z.number().int().min(100).max(900).optional(),
  lineHeight: z.enum(LINE_HEIGHT_OPTIONS).optional(),
  /** Keyed by the id of a style in the scale. */
  overrides: z
    .record(
      stepIdSchema,
      z.strictObject({
        fontFamily: fontNameSchema.optional(),
        fontWeight: textStyleSchema.shape.fontWeight.optional(),
        fontSize: z.number().min(6).max(200).optional(),
        lineHeight: z.number().min(6).max(300).optional(),
        letterSpacing: z.number().min(-10).max(20).optional(),
      }),
    )
    .optional(),
});

const breakpointChangesSchema = z.strictObject({
  columns: breakpointSchema.shape.columns.optional(),
  gutter: z.number().min(0).max(200).optional(),
  margin: z.number().min(0).max(400).optional(),
  minWidth: z.number().int().min(0).max(4000).optional(),
  maxWidth: z.number().min(200).max(4000).nullable().optional(),
});

/** Everything a user can change. Every field is optional: a missing field means "use the variant". */
export const changesSchema = z.strictObject({
  colors: z.partialRecord(z.enum(PALETTE_NAMES), hexSchema).optional(),
  headingFont: fontNameSchema.optional(),
  bodyFont: fontNameSchema.optional(),
  monoFont: fontNameSchema.optional(),
  corners: z.enum(CORNER_OPTIONS).optional(),
  density: z.enum(DENSITY_OPTIONS).optional(),
  shadows: z.enum(SHADOW_OPTIONS).optional(),
  typography: typographyChangesSchema.optional(),
  spacing: z
    .strictObject({
      base: z.literal(SPACING_BASES).optional(),
      overrides: z.record(stepIdSchema, pixelsSchema).optional(),
    })
    .optional(),
  layout: z
    .strictObject({ overrides: z.record(stepIdSchema, breakpointChangesSchema).optional() })
    .optional(),
  radius: z.strictObject({ overrides: z.record(stepIdSchema, pixelsSchema).optional() }).optional(),
  /** When true, failing text colors move to the nearest shade that passes. */
  fixContrast: z.boolean().optional(),
});

export const DOCUMENT_VERSION = 2;

/** What we save and share: the chosen style and variant plus the user's changes, never the generated output. */
export const designDocumentSchema = z.strictObject({
  schemaVersion: z.literal(DOCUMENT_VERSION),
  name: z.string().min(1).max(100),
  presetId: z.string().min(1),
  variantId: z.string().min(1),
  /** Not used yet. Kept so a later version can tell which edition of a style a design was made with. */
  presetVersion: z.number().int().positive(),
  changes: changesSchema,
});

export type TypographyChanges = z.infer<typeof typographyChangesSchema>;
export type BreakpointChanges = z.infer<typeof breakpointChangesSchema>;
export type Changes = z.infer<typeof changesSchema>;
export type DesignDocument = z.infer<typeof designDocumentSchema>;
