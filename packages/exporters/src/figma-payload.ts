import { type DesignSystem, designSystemSchema } from '@dsg/core';
import * as z from 'zod';

const FORMAT_NAME = 'design-system-generator';
const CURRENT_FORMAT_VERSION = 2;

export const figmaPayloadSchema = z.object({
  format: z.literal(FORMAT_NAME),
  formatVersion: z.literal(CURRENT_FORMAT_VERSION),
  designSystem: designSystemSchema,
});
export type FigmaPayload = z.infer<typeof figmaPayloadSchema>;

export type ParseResult = { ok: true; designSystem: DesignSystem } | { ok: false; message: string };

const MESSAGE_NOT_AN_EXPORT =
  'This is not a design system export. In the web app, choose "Copy for Figma" and paste the result here.';
const MESSAGE_NEWER_VERSION =
  'This export was made by a newer version of the app. Update the Figma plugin and try again.';
const MESSAGE_OLDER_VERSION =
  'This export was made by an older version of the app. Export the design again from the web app and paste the new text here.';
const MESSAGE_DAMAGED =
  'This export looks damaged or incomplete. Copy it again from the web app, and make sure all of it is pasted.';

export function toFigmaPayload(designSystem: DesignSystem): string {
  const payload: FigmaPayload = {
    format: FORMAT_NAME,
    formatVersion: CURRENT_FORMAT_VERSION,
    designSystem,
  };
  return JSON.stringify(payload, null, 2);
}

/** Reads text made by `toFigmaPayload`. Never throws; `message` is written for end users. */
export function parseFigmaPayload(text: string): ParseResult {
  const trimmed = typeof text === 'string' ? text.trim().replace(/^\uFEFF/, '') : '';

  let data: unknown;
  try {
    data = JSON.parse(trimmed);
  } catch {
    // A copy cut off halfway still contains the marker; anything else is simply not ours.
    return fail(trimmed.includes(FORMAT_NAME) ? MESSAGE_DAMAGED : MESSAGE_NOT_AN_EXPORT);
  }

  if (!isRecord(data) || data.format !== FORMAT_NAME) return fail(MESSAGE_NOT_AN_EXPORT);
  if (typeof data.formatVersion === 'number' && data.formatVersion !== CURRENT_FORMAT_VERSION) {
    const isNewer = data.formatVersion > CURRENT_FORMAT_VERSION;
    return fail(isNewer ? MESSAGE_NEWER_VERSION : MESSAGE_OLDER_VERSION);
  }

  const parsed = figmaPayloadSchema.safeParse(data);
  return parsed.success
    ? { ok: true, designSystem: parsed.data.designSystem }
    : fail(MESSAGE_DAMAGED);
}

function fail(message: string): ParseResult {
  return { ok: false, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
