/**
 * `headingLg` becomes `heading-lg`. Used for every CSS variable name, in the preview, the CSS export
 * and the code hints in Figma, so all three always agree. Unsafe characters become hyphens.
 */
export function toKebabCase(name: string): string {
  return name
    .replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-');
}
