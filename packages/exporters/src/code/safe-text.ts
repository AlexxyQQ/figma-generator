/**
 * Escapes for text that goes into generated files. Names and fonts can come from a share link, so
 * every function here must give a result that cannot end its surroundings early.
 *
 * Direction marks and line separators are escaped everywhere, because they can make source code
 * read differently from how it runs.
 */

const HIDDEN_CHARACTERS =
  '\\p{Cc}\\u061c\\u200e\\u200f\\u2028\\u2029\\u202a-\\u202e\\u2066-\\u2069\\ufeff';

/** Matches the characters in `extra` (the inside of a character class) and the hidden ones. */
const matcher = (extra: string): RegExp => new RegExp(`[${extra}${HIDDEN_CHARACTERS}]`, 'gu');
const HIDDEN = matcher('');

/** Half of a surrogate pair cannot be written to a file, so it becomes U+FFFD. */
const wellFormed = (value: string): string =>
  value.replace(
    /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g,
    '\ufffd',
  );

const codePoint = (character: string): number => character.codePointAt(0) ?? 0;
const hex = (value: number, digits = 4): string => value.toString(16).padStart(digits, '0');

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

/** Safe as HTML text and inside a quoted attribute. */
export function escapeHtml(value: string): string {
  return wellFormed(value).replace(matcher('&<>"\'`'), (character) => {
    if (character === '\n' || character === '\t') return character;
    return HTML_ESCAPES[character] ?? `&#x${hex(codePoint(character))};`;
  });
}

const JS_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

/**
 * A double-quoted JavaScript or TypeScript string, with the quotes. The angle brackets are
 * escaped, so it also works inside a `<script>` element and cannot write `</script>`.
 */
export function jsString(value: string): string {
  const body = wellFormed(value).replace(
    matcher('\\\\"<>&'),
    (character) => JS_ESCAPES[character] ?? `\\u${hex(codePoint(character))}`,
  );
  return `"${body}"`;
}

/** A single-quoted Dart string, with the quotes. `$` would start an interpolation. */
export function dartString(value: string): string {
  const body = wellFormed(value).replace(matcher("\\\\'$"), (character) => {
    if (character === '\n') return '\\n';
    if (character === '\r') return '\\r';
    if (character === '\t') return '\\t';
    return /[\\'$]/.test(character) ? `\\${character}` : `\\u{${hex(codePoint(character), 1)}}`;
  });
  return `'${body}'`;
}

const YAML_ESCAPES: Record<string, string> = { '\\': '\\\\', '"': '\\"', '\n': '\\n', '\t': '\\t' };

/** A double-quoted YAML string, with the quotes. Quoting makes `:`, `#` and `-` harmless. */
export function yamlString(value: string): string {
  const body = wellFormed(value).replace(
    matcher('\\\\"\\u0085'),
    (character) => YAML_ESCAPES[character] ?? `\\u${hex(codePoint(character))}`,
  );
  return `"${body}"`;
}

/** Plain text for a `//` comment, or anywhere a single line is needed. */
export function oneLine(value: string): string {
  return wellFormed(value).replace(HIDDEN, ' ').replace(/\s+/g, ' ').trim();
}

/** One line of Markdown text, shown as typed. */
export function markdownText(value: string): string {
  return oneLine(value)
    .replace(/[\\`*_[\]<>|~&#()!]/g, '\\$&')
    .replace(/^([-+])/, '\\$1')
    .replace(/^(\d+)([.)])/, '$1\\$2');
}

/** Inline code. The fence is longer than any run of backticks in the text. */
export function markdownCode(value: string): string {
  const text = oneLine(value);
  const longestRun = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longestRun + 1);
  return `${fence} ${text} ${fence}`;
}
