import {
  type DesignSystem,
  RADIUS_NAMES,
  radiusFor,
  SHADOW_NAMES,
  SPACING_NAMES,
  spacingFor,
} from '@dsg/core';
import {
  assignment,
  call,
  collection,
  dartColor,
  dartFile,
  dartName,
  dartNumber,
  docComment,
  flutterBlur,
  separated,
} from '../dart';
import { GENERATED } from '../header';

function numbers(
  className: string,
  summary: string,
  entries: readonly (readonly [string, number])[],
): string {
  return [
    docComment(summary),
    `abstract final class ${className} {`,
    ...entries.map(([name, value]) => assignment(`static const double ${name}`, dartNumber(value))),
    '}',
  ].join('\n');
}

/** `lib/src/tokens/spacing.dart`. */
export function spacingDart(designSystem: DesignSystem): string {
  const entries = SPACING_NAMES.map(
    (name) => [dartName('space', name), spacingFor(designSystem, name)] as const,
  );
  return dartFile(
    GENERATED,
    [],
    numbers(
      'DsSpacing',
      `Spacing in logical pixels. One step is ${dartNumber(designSystem.spacing.base)}.`,
      entries,
    ),
  );
}

/** `lib/src/tokens/radius.dart`. */
export function radiusDart(designSystem: DesignSystem): string {
  const entries = RADIUS_NAMES.map(
    (name) => [dartName('radius', name), radiusFor(designSystem, name)] as const,
  );
  return dartFile(
    GENERATED,
    [],
    numbers(
      'DsRadius',
      'Corner radii in logical pixels. `radiusFull` is large enough to make a pill of any control.',
      entries,
    ),
  );
}

function shadowLayer(layer: DesignSystem['shadows']['sm'][number]): string {
  return call(
    'BoxShadow',
    [
      `color: ${dartColor(layer.color, layer.opacity)}`,
      `offset: Offset(${dartNumber(layer.x)}, ${dartNumber(layer.y)})`,
      `blurRadius: ${dartNumber(flutterBlur(layer.blur))}`,
      ...(layer.spread === 0 ? [] : [`spreadRadius: ${dartNumber(layer.spread)}`]),
    ],
    '    ',
  );
}

/** `lib/src/tokens/shadows.dart`. */
export function shadowsDart(designSystem: DesignSystem): string {
  const insetCount = Object.values(designSystem.shadows)
    .flat()
    .filter((layer) => layer.inset).length;
  const members = SHADOW_NAMES.map((name) => {
    const layers = (designSystem.shadows[name] ?? []).filter((layer) => !layer.inset);
    const list = collection('[', ']', layers.map(shadowLayer), '  ');
    return assignment(`static const List<BoxShadow> ${dartName('shadow', name)}`, list);
  });
  return dartFile(
    GENERATED,
    ["import 'package:flutter/widgets.dart';"],
    [
      docComment(
        'Shadow levels. Each blur is converted from the CSS value, because Flutter blurs differently.',
      ),
      ...(insetCount === 0
        ? []
        : [
            `// Inset shadows cannot be drawn by BoxShadow, so ${insetCount} inset ${insetCount === 1 ? 'layer is' : 'layers are'} left out.`,
          ]),
      'abstract final class DsShadows {',
      ...separated(members),
      '}',
    ].join('\n'),
  );
}
