import * as z from 'zod';
import { DEVICES, PALETTE_NAMES } from './names';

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

/** The part of a text style that changes on small screens. */
export const textSizeSchema = textStyleSchema.pick({
  fontSize: true,
  lineHeight: true,
  letterSpacing: true,
});

export const fontFamilySchema = z.object({
  /** A Google Fonts name. */
  name: z.string().min(1).max(100),
  fallback: z.enum(['sans-serif', 'serif', 'monospace']),
});

/** One shadow. `opacity` is 0 to 1 and applies to `color`. A level can stack several. */
export const shadowLayerSchema = z.object({
  x: z.number(),
  y: z.number(),
  blur: z.number().min(0),
  spread: z.number(),
  opacity: z.number().min(0).max(1),
  color: hexSchema,
  inset: z.boolean(),
});

/** The four numbers of CSS `cubic-bezier()`. */
export const cubicBezierSchema = z.tuple([z.number(), z.number(), z.number(), z.number()]);

/** From `minWidth` up to the next breakpoint, content sits on this grid. */
export const breakpointSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  minWidth: z.number().int().min(0),
  columns: z.number().int().min(1).max(24),
  gutter: z.number().min(0),
  margin: z.number().min(0),
  maxWidth: z.number().positive().nullable(),
  device: z.enum(DEVICES),
});

export type Hex = z.infer<typeof hexSchema>;
export type ColorRef = z.infer<typeof colorRefSchema>;
export type TextStyle = z.infer<typeof textStyleSchema>;
export type TextSize = z.infer<typeof textSizeSchema>;
export type FontFamily = z.infer<typeof fontFamilySchema>;
export type CubicBezier = z.infer<typeof cubicBezierSchema>;
export type Breakpoint = z.infer<typeof breakpointSchema>;
export type ShadowLayer = z.infer<typeof shadowLayerSchema>;
