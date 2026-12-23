import { describe, expect, it } from 'vitest';
import { chooseFamily, fontFallbackFor } from './font-family';

const inter = { name: 'Inter', fallback: 'sans-serif' } as const;

describe('chooseFamily', () => {
  it.each([
    ['Lora', 'serif'],
    ['Fraunces', 'serif'],
    ['IBM Plex Serif', 'serif'],
    ['Roboto Slab', 'serif'],
    ['Source Sans 3', 'sans-serif'],
    ['Some Unknown Font', 'sans-serif'],
    ['JetBrains Mono', 'monospace'],
  ])('gives %s a %s fallback', (name, fallback) => {
    expect(chooseFamily('heading', inter, name)).toEqual({ name, fallback });
  });

  it('keeps the family of the style when nothing else is chosen', () => {
    expect(chooseFamily('heading', inter, undefined)).toBe(inter);
  });

  it('always gives the code font a monospace fallback', () => {
    expect(chooseFamily('mono', inter, 'Lora').fallback).toBe('monospace');
  });
});

describe('fontFallbackFor', () => {
  const families = {
    heading: { name: 'My Display', fallback: 'serif' },
    body: inter,
    mono: { name: 'JetBrains Mono', fallback: 'monospace' },
  } as const;

  it('uses what the family says, and reads the name of any other font', () => {
    expect(fontFallbackFor({ families, styles: [], roles: {} as never }, 'My Display')).toBe(
      'serif',
    );
    expect(fontFallbackFor({ families, styles: [], roles: {} as never }, 'Fira Code')).toBe(
      'monospace',
    );
  });
});
