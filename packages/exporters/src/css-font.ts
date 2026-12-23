/**
 * A font name that is safe to place inside a CSS value, followed by a generic fallback.
 * Names can come from a shared link, so everything except letters, numbers, spaces and a few
 * harmless marks is dropped. That removes quotes, backslashes, semicolons, braces and comments.
 */
export function toCssFontFamily(fontName: string): string {
  const safeName = fontName
    .replace(/[^\p{L}\p{N} ._-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return safeName ? `"${safeName}", sans-serif` : 'sans-serif';
}
