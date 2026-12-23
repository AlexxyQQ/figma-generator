import { z } from 'zod';
import { PALETTE_NAMES } from './names';

/** A six-digit lowercase hex color. Short or malformed values such as `#f87c4` are rejected. */
export const hexSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^#[0-9a-f]{6}$/, 'Use a six-digit hex color, for example #ffc800');

export const colorRefSchema = z.object({ palette: z.enum(PALETTE_NAMES), step: z.string() });

/** All sizes are pixels. */
export const textStyleSchema = z.object({
  fontFamily: z.string().min(1),
  fontWeight: z.number().int().min(100).max(900),
  fontSize: z.number().positive(),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
});

/** One drop shadow. Color is always black; `opacity` is 0 to 1. A level can stack several. */
export const shadowLayerSchema = z.object({
  x: z.number(),
  y: z.number(),
  blur: z.number().min(0),
  spread: z.number(),
  opacity: z.number().min(0).max(1),
});

export type Hex = z.infer<typeof hexSchema>;
export type ColorRef = z.infer<typeof colorRefSchema>;
export type TextStyle = z.infer<typeof textStyleSchema>;
export type ShadowLayer = z.infer<typeof shadowLayerSchema>;
