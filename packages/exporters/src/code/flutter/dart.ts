import { dartIdentifier } from '../safe-names';
import { oneLine } from '../safe-text';

/**
 * Small helpers to write Dart source that `dart format` leaves alone. Generated files only hold
 * declarations, each argument or entry on its own line with a trailing comma.
 */

const PAGE_WIDTH = 80;

/** Four decimals are plenty for sizes and keep results such as 0.1 + 0.2 tidy. */
export function dartNumber(value: number): string {
  const text = String(Number(value.toFixed(4)));
  return text === '-0' ? '0' : text;
}

/** `Color(0xFF1A2B3C)`. `opacity` is 0 to 1. */
export function dartColor(hex: string, opacity = 1): string {
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');
  return `Color(0x${`${alpha}${hex.slice(1)}`.toUpperCase()})`;
}

/**
 * CSS `blur` is twice the standard deviation of the blur. Flutter's `blurRadius` becomes a standard
 * deviation of `blurRadius * 0.57735 + 0.5`, so the same look needs a different number.
 */
export function flutterBlur(cssBlur: number): number {
  return Math.max(0, (cssBlur / 2 - 0.5) / 0.57735);
}

/** Every word becomes part of one camelCase name: `('space', '2xs')` gives `space2xs`. */
export function dartName(...parts: string[]): string {
  return dartIdentifier(parts.join(' '), { prefix: 'v', fallback: 'name' });
}

/** The same names, made different when two would collide. Case counts, as Dart is case sensitive. */
export function distinct(names: readonly string[]): string[] {
  const taken = new Set<string>();
  return names.map((name) => {
    let candidate = name;
    for (let count = 2; taken.has(candidate); count += 1) candidate = `${name}${count}`;
    taken.add(candidate);
    return candidate;
  });
}

/** A `///` comment, wrapped to the page width. */
export function docComment(text: string, indent = ''): string {
  const prefix = `${indent}///`;
  const lines: string[] = [];
  let line = prefix;
  for (const word of oneLine(text).split(' ')) {
    if (line !== prefix && `${line} ${word}`.length > PAGE_WIDTH) {
      lines.push(line);
      line = prefix;
    }
    line = `${line} ${word}`;
  }
  return [...lines, line].join('\n');
}

/**
 * A member such as `static const x = value;`. A single line that is too long breaks after `=`, as
 * the formatter does. A value on several lines is left as it is.
 */
export function assignment(declaration: string, value: string, indent = '  '): string {
  const line = `${indent}${declaration} = ${value};`;
  if (value.includes('\n') || line.length <= PAGE_WIDTH) return line;
  return `${indent}${declaration} =\n${indent}    ${value};`;
}

/** `Name(\n  a,\n  b,\n)` with every argument on its own line. */
export function call(name: string, args: readonly string[], indent: string): string {
  if (args.length === 0) return `${name}()`;
  const inner = args.map((arg) => `${indent}  ${arg},`).join('\n');
  return `${name}(\n${inner}\n${indent})`;
}

/** `{\n  key: value,\n}` for a map or a list. */
export function collection(
  open: string,
  close: string,
  items: readonly string[],
  indent: string,
): string {
  if (items.length === 0) return `${open}${close}`;
  return `${open}\n${items.map((item) => `${indent}  ${item},`).join('\n')}\n${indent}${close}`;
}

export function dartFile(header: string, imports: readonly string[], body: string): string {
  const importBlock = imports.length > 0 ? `${imports.join('\n')}\n\n` : '';
  return `// ${header}\n\n${importBlock}${body}\n`;
}

/** Members that take several lines are set apart by blank lines, as the formatter wants. */
export function separated(items: readonly string[]): string[] {
  return items.flatMap((item, index) => (index === 0 ? [item] : ['', item]));
}
