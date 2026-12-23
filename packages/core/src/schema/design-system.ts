import { z } from 'zod';
import {
  PALETTE_NAMES,
  RADIUS_NAMES,
  SEMANTIC_ROLES,
  SHADOW_NAMES,
  SPACING_NAMES,
  TEXT_STYLE_NAMES,
} from './names';
import { colorRefSchema, hexSchema, shadowLayerSchema, textStyleSchema } from './values';

const semanticColorsSchema = z.record(z.enum(SEMANTIC_ROLES), colorRefSchema);

export const componentTokensSchema = z.object({
  controlPaddingX: z.enum(SPACING_NAMES),
  buttonHeight: z.number().positive(),
  buttonRadius: z.enum(RADIUS_NAMES),
  buttonText: z.enum(TEXT_STYLE_NAMES),
  inputHeight: z.number().positive(),
  inputRadius: z.enum(RADIUS_NAMES),
  inputStyle: z.enum(['outlined', 'filled', 'underlined']),
  checkboxRadius: z.enum(RADIUS_NAMES),
  cardRadius: z.enum(RADIUS_NAMES),
  cardPadding: z.enum(SPACING_NAMES),
  cardShadow: z.enum(SHADOW_NAMES),
  cardBorder: z.boolean(),
  badgeRadius: z.enum(RADIUS_NAMES),
  borderWidth: z.number().min(0),
});

/** The finished result of `generate()`. The preview, the exporters and Figma all read only this. */
export const designSystemSchema = z.object({
  meta: z.object({
    name: z.string().min(1),
    presetId: z.string(),
    presetName: z.string(),
    disclaimer: z.string(),
  }),
  /** Step names differ per style: Material uses tones, others use 50 to 950. */
  palettes: z.record(z.enum(PALETTE_NAMES), z.record(z.string(), hexSchema)),
  semantic: z.object({ light: semanticColorsSchema, dark: semanticColorsSchema }),
  spacing: z.record(z.enum(SPACING_NAMES), z.number().min(0)),
  radius: z.record(z.enum(RADIUS_NAMES), z.number().min(0)),
  shadows: z.record(z.enum(SHADOW_NAMES), z.array(shadowLayerSchema)),
  typography: z.record(z.enum(TEXT_STYLE_NAMES), textStyleSchema),
  components: componentTokensSchema,
});

export type SemanticColors = z.infer<typeof semanticColorsSchema>;
export type ComponentTokens = z.infer<typeof componentTokensSchema>;
export type DesignSystem = z.infer<typeof designSystemSchema>;
