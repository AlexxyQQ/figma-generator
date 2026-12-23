export const DEFAULT_FONTS: FontName[] = [
  { family: 'Inter', style: 'Regular' },
  { family: 'Inter', style: 'Medium' },
  { family: 'Inter', style: 'Semi Bold' },
  { family: 'Inter', style: 'Bold' },
  { family: 'Inter', style: 'Italic' },
  { family: 'Roboto', style: 'Regular' },
  { family: 'Roboto', style: 'Medium' },
  { family: 'Roboto', style: 'Bold' },
  { family: 'Poppins', style: 'Regular' },
  { family: 'Poppins', style: 'SemiBold' },
  { family: 'Poppins', style: 'Bold' },
];

const nameOf = (font: FontName) => `${font.family}/${font.style}`;

export class FakeFonts {
  private readonly loaded = new Set<string>();
  constructor(readonly available: FontName[]) {}

  async load(font: FontName): Promise<void> {
    if (!this.available.some((candidate) => nameOf(candidate) === nameOf(font))) {
      throw new Error(`The font "${font.family} ${font.style}" could not be loaded`);
    }
    this.loaded.add(nameOf(font));
  }

  requireLoaded(font: FontName, action: string): void {
    if (!this.loaded.has(nameOf(font))) {
      throw new Error(`Cannot ${action} with unloaded font "${font.family} ${font.style}"`);
    }
  }
}
