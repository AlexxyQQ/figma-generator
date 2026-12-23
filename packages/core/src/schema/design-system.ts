import * as z from 'zod';
import {
  BADGE_TYPES,
  BUTTON_STATES,
  BUTTON_STYLES,
  CHECKBOX_STATES,
  CHECKBOX_VALUES,
  INPUT_STATES,
  TEXT_PARTS,
} from '../component-looks';
import {
  PALETTE_NAMES,
  RADIUS_NAMES,
  SEMANTIC_ROLES,
  SHADOW_NAMES,
  SPACING_NAMES,
  TEXT_STYLE_NAMES,
} from './names';
import { checkRoles, scaleSchema } from './scale';
import {
  breakpointSchema,
  colorRefSchema,
  cubicBezierSchema,
  fontFamilySchema,
  hexSchema,
  shadowLayerSchema,
  textSizeSchema,
  textStyleSchema,
} from './values';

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

const lookSchema = z.object({
  fill: z.enum(SEMANTIC_ROLES).optional(),
  text: z.enum(SEMANTIC_ROLES),
  border: z.enum(SEMANTIC_ROLES).optional(),
});

/** Which color role each part of a component uses. A style can change parts of the default table. */
export const componentLooksSchema = z.object({
  button: z.record(z.enum(BUTTON_STYLES), z.record(z.enum(BUTTON_STATES), lookSchema)),
  input: z.record(z.enum(INPUT_STATES), lookSchema),
  checkbox: z.record(z.enum(CHECKBOX_VALUES), z.record(z.enum(CHECKBOX_STATES), lookSchema)),
  badge: z.record(z.enum(BADGE_TYPES), lookSchema),
  text: z.record(z.enum(TEXT_PARTS), z.enum(TEXT_STYLE_NAMES)),
});

const typographySchema = z
  .object({
    families: z.object({
      heading: fontFamilySchema,
      body: fontFamilySchema,
      mono: fontFamilySchema,
    }),
    /** The style's own type scale, with its own names. */
    styles: z.array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        /** Heading for lists, such as "Headline". */
        group: z.string().min(1),
        value: textStyleSchema,
        /** Used on phones. Missing when the size stays the same. */
        compact: textSizeSchema.optional(),
      }),
    ),
    roles: z.record(z.enum(TEXT_STYLE_NAMES), z.string()),
  })
  .superRefine((typography, context) => checkRoles(typography.roles, typography.styles, context));

const pixelScaleSchema = scaleSchema(z.number().min(0));

const spacingSchema = pixelScaleSchema
  .extend({ base: z.number().positive(), roles: z.record(z.enum(SPACING_NAMES), z.string()) })
  .superRefine((spacing, context) => checkRoles(spacing.roles, spacing.steps, context));

const radiusSchema = pixelScaleSchema
  .extend({ roles: z.record(z.enum(RADIUS_NAMES), z.string()) })
  .superRefine((radius, context) => checkRoles(radius.roles, radius.steps, context));

/**
 * The finished result of `generate()`. The preview, the exporters and Figma all read only this.
 *
 * Scales hold the style's own steps. Roles are the fixed names components use, and each points at
 * one step. Read a role with the helpers in `tokens.ts`.
 */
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
  typography: typographySchema,
  spacing: spacingSchema,
  radius: radiusSchema,
  layout: z.object({ breakpoints: z.array(breakpointSchema).min(1) }),
  shadows: z.record(z.enum(SHADOW_NAMES), z.array(shadowLayerSchema)),
  motion: z.object({
    durations: scaleSchema(z.number().min(0)),
    easings: scaleSchema(cubicBezierSchema),
  }),
  border: z.object({ widths: pixelScaleSchema }),
  components: componentTokensSchema,
  looks: componentLooksSchema,
});

export type SemanticColors = z.infer<typeof semanticColorsSchema>;
export type ComponentTokens = z.infer<typeof componentTokensSchema>;
export type ComponentLooks = z.infer<typeof componentLooksSchema>;
export type DesignSystem = z.infer<typeof designSystemSchema>;
export type Typography = DesignSystem['typography'];
export type TypeStyle = Typography['styles'][number];
export type Spacing = DesignSystem['spacing'];
export type Radius = DesignSystem['radius'];
