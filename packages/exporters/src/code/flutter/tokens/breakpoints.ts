import type { Breakpoint, DesignSystem } from '@dsg/core';
import { dartString } from '../../safe-text';
import {
  assignment,
  call,
  collection,
  dartFile,
  dartName,
  dartNumber,
  distinct,
  docComment,
  separated,
} from '../dart';
import { GENERATED } from '../header';

function breakpoint(value: Breakpoint): string {
  return call(
    'DsBreakpoint',
    [
      `id: ${dartString(value.id)}`,
      `label: ${dartString(value.label)}`,
      `minWidth: ${dartNumber(value.minWidth)}`,
      `columns: ${value.columns}`,
      `gutter: ${dartNumber(value.gutter)}`,
      `margin: ${dartNumber(value.margin)}`,
      ...(value.maxWidth === null ? [] : [`maxWidth: ${dartNumber(value.maxWidth)}`]),
      `device: DsDevice.${value.device}`,
    ],
    '  ',
  );
}

/** `lib/src/tokens/breakpoints.dart`. Breakpoints are sorted by width, as `forWidth` needs. */
export function breakpointsDart({ layout }: DesignSystem): string {
  const sorted = [...layout.breakpoints].sort((a, b) => a.minWidth - b.minWidth);
  const names = distinct(sorted.map(({ id }) => dartName(id)));
  const members = sorted.map((value, index) =>
    [
      docComment(`${value.label}, from ${dartNumber(value.minWidth)} px.`, '  '),
      assignment(`static const DsBreakpoint ${names[index]}`, breakpoint(value)),
    ].join('\n'),
  );
  return dartFile(
    GENERATED,
    ["import 'breakpoint.dart';"],
    [
      docComment('The breakpoints of the design, from the narrowest screen to the widest.'),
      'abstract final class DsBreakpoints {',
      separated(members).join('\n'),
      '',
      assignment('static const List<DsBreakpoint> all', collection('[', ']', names, '  ')),
      '}',
    ].join('\n'),
  );
}
