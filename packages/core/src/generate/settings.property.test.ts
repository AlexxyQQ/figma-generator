import { describe, expect, it } from 'vitest';
import { type Changes, designSystemSchema, LINE_HEIGHT_OPTIONS, SPACING_BASES } from '../schema';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';

/** A small seeded generator, so a failing combination can be replayed. */
function random(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  return {
    between: (low: number, high: number) => low + next() * (high - low),
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T,
    chance: (probability: number) => next() < probability,
  };
}

function randomChanges(seed: number): Changes {
  const dice = random(seed);
  const changes: Changes = {};
  if (dice.chance(0.5)) {
    changes.typography = {
      ...(dice.chance(0.7) && { baseSize: dice.between(14, 20) }),
      ...(dice.chance(0.7) && { ratio: dice.between(1.125, 1.5) }),
      ...(dice.chance(0.5) && { lineHeight: dice.pick(LINE_HEIGHT_OPTIONS) }),
    };
  }
  if (dice.chance(0.6)) {
    changes.spacing = { base: dice.pick(SPACING_BASES) };
  }
  if (dice.chance(0.5)) changes.density = dice.pick(['compact', 'default', 'comfortable'] as const);
  if (dice.chance(0.5))
    changes.corners = dice.pick(['square', 'small', 'medium', 'large', 'pill'] as const);
  return changes;
}

describe('any mix of settings', () => {
  it('keeps the invariants of a design system', { timeout: 30_000 }, () => {
    for (let seed = 1; seed <= 400; seed++) {
      const changes = randomChanges(seed);
      const label = `seed ${seed}: ${JSON.stringify(changes)}`;
      const system = generate(fixturePreset, documentWith(changes));
      expect(designSystemSchema.safeParse(system).success, label).toBe(true);

      for (const group of ['heading', 'body']) {
        const sizes = system.typography.styles
          .filter((style) => style.group === group)
          .map((style) => style.value.fontSize);
        const original = fixturePreset.typography.styles
          .filter((style) => style.group === group)
          .map((style) => style.value.fontSize);
        // Original sizes go down the list, so the result must keep every pair in the same order.
        for (let a = 0; a < sizes.length; a++) {
          for (let b = a + 1; b < sizes.length; b++) {
            const [first, second] = [sizes[a] ?? 0, sizes[b] ?? 0];
            const [oldFirst, oldSecond] = [original[a] ?? 0, original[b] ?? 0];
            expect(Math.sign(first - second), label).toBe(Math.sign(oldFirst - oldSecond));
          }
        }
      }
      for (const { value, compact } of system.typography.styles) {
        expect(Number.isInteger(value.fontSize * 2), label).toBe(true);
        expect(value.lineHeight, label).toBeGreaterThanOrEqual(value.fontSize);
        if (changes.typography) expect(value.lineHeight % 4, label).toBe(0);
        if (compact) {
          expect(compact.fontSize, label).toBeLessThanOrEqual(value.fontSize);
          expect(compact.lineHeight, label).toBeGreaterThanOrEqual(compact.fontSize);
        }
      }
      const spacing = system.spacing.steps.map((step) => step.value);
      expect(
        spacing.every((value) => Number.isInteger(value)),
        label,
      ).toBe(true);
      expect(
        spacing.every((value, index) => index === 0 || value > (spacing[index - 1] ?? 0)),
        label,
      ).toBe(true);
    }
  });

  it('never changes its inputs', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const document = documentWith(randomChanges(seed));
      const before = cloneData({ preset: fixturePreset, document });
      expect(generate(fixturePreset, document)).toEqual(generate(fixturePreset, document));
      expect({ preset: fixturePreset, document }).toEqual(before);
    }
  });
});
