import type { DesignSystem } from '@dsg/core';
import { assignment, dartFile, dartName, dartNumber, distinct, docComment } from '../dart';
import { GENERATED } from '../header';

function members(
  steps: readonly { id: string }[],
  declaration: (name: string, index: number) => string,
  value: (index: number) => string,
): string[] {
  const names = distinct(steps.map(({ id }) => dartName(id)));
  return names.map((name, index) => assignment(declaration(name, index), value(index)));
}

/** `lib/src/tokens/motion.dart`. */
export function motionDart({ motion }: DesignSystem): string {
  const durations = motion.durations.steps;
  const easings = motion.easings.steps;
  return dartFile(
    GENERATED,
    ["import 'package:flutter/animation.dart';"],
    [
      docComment('How long animations take.'),
      'abstract final class DsDurations {',
      ...members(
        durations,
        (name) => `static const Duration ${name}`,
        (index) => `Duration(milliseconds: ${dartNumber(durations[index]?.value ?? 0)})`,
      ),
      '}',
      '',
      docComment('Easing curves, from the four numbers of CSS `cubic-bezier()`.'),
      'abstract final class DsEasings {',
      ...members(
        easings,
        (name) => `static const Cubic ${name}`,
        (index) => `Cubic(${(easings[index]?.value ?? []).map(dartNumber).join(', ')})`,
      ),
      '}',
    ].join('\n'),
  );
}
