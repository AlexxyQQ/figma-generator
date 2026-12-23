export interface Option {
  value: string;
  label: string;
}

export const WEIGHTS: readonly Option[] = [
  { value: '100', label: 'Thin 100' },
  { value: '200', label: 'Extra light 200' },
  { value: '300', label: 'Light 300' },
  { value: '400', label: 'Regular 400' },
  { value: '500', label: 'Medium 500' },
  { value: '600', label: 'Semibold 600' },
  { value: '700', label: 'Bold 700' },
  { value: '800', label: 'Extra bold 800' },
  { value: '900', label: 'Black 900' },
];

export const RATIOS: readonly Option[] = [
  { value: '1.125', label: 'Major second 1.125' },
  { value: '1.2', label: 'Minor third 1.2' },
  { value: '1.25', label: 'Major third 1.25' },
  { value: '1.333', label: 'Perfect fourth 1.333' },
  { value: '1.414', label: 'Augmented fourth 1.414' },
  { value: '1.5', label: 'Perfect fifth 1.5' },
];

/** A shared link can hold a value the list does not name. Keep it visible rather than show the wrong option. */
export function withCurrent(options: readonly Option[], current: number): readonly Option[] {
  const value = String(current);
  return options.some((option) => option.value === value)
    ? options
    : [...options, { value, label: `Custom ${value}` }];
}
