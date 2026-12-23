/** Figma colors are 0 to 1. Input is the six-digit hex the schema guarantees. */
export function hexToRgb(hex: string): RGB {
  const channel = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return { r: channel(1), g: channel(3), b: channel(5) };
}
