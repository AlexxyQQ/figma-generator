/**
 * Names for identifiers, packages and files, made from any text. Design names can be empty, written
 * in any script, very long or equal to a reserved word, and the result must still work.
 */

export interface IdentifierOptions {
  /** Put in front of a name that starts with a digit: `2xs` becomes `space2xs`. */
  prefix?: string;
  /** Used when nothing usable is left, for example for a name of only emoji. */
  fallback?: string;
}

const MAX_PACKAGE_NAME = 60;
const MAX_FILE_NAME = 80;

/** Letters and digits in ASCII only. Accents are dropped (`é` becomes `e`). Other scripts vanish. */
function words(name: string): string[] {
  return name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const lowerFirst = (word: string): string => word.charAt(0).toLowerCase() + word.slice(1);
const isShouting = (word: string): boolean => word === word.toUpperCase();
const soften = (word: string): string => (isShouting(word) ? word.toLowerCase() : word);

function camelCase(parts: string[]): string {
  const [first = '', ...rest] = parts.map(soften);
  return lowerFirst(first) + rest.map(capitalize).join('');
}

const DART_RESERVED = new Set(
  `abstract as assert async await base break case catch class const continue covariant default
  deferred do dynamic else enum export extends extension external factory false final finally for
  Function get hide if implements import in interface is late library mixin new null of on operator
  part required rethrow return sealed set show static super switch sync this throw true try typedef
  var void when while with yield`.split(/\s+/),
);

export function dartIdentifier(
  name: string,
  { prefix = 'v', fallback = 'name' }: IdentifierOptions = {},
): string {
  const parts = words(name);
  if (parts.length === 0) return dartIdentifier(fallback, { prefix });
  let identifier = camelCase(parts);
  if (/^\d/.test(identifier)) identifier = camelCase([prefix, ...parts]);
  return DART_RESERVED.has(identifier) ? `${identifier}_` : identifier;
}

/** Names that would clash with a dependency of the export, or with a Node module. */
const NPM_RESERVED = new Set(
  `react react-dom typescript vite tailwindcss assert buffer cluster console constants crypto dgram
  dns domain events fs http https module net os path process punycode querystring readline repl
  stream sys timers tls tty url util v8 vm zlib`.split(/\s+/),
);

/** Names that would clash with a package the export depends on, or with the Dart SDK. */
const DART_PACKAGE_RESERVED = new Set([
  ...DART_RESERVED,
  ...`flutter flutter_test flutter_lints flutter_localizations test dart meta collection path
  async convert core math io ui typed_data characters material_color_utilities`.split(/\s+/),
]);

function limited(base: string, separator: string): string {
  return base.slice(0, MAX_PACKAGE_NAME).replace(new RegExp(`${separator}+$`), '');
}

/** A valid npm package name. Lowercase letters, digits and hyphens only. */
export function npmPackageName(name: string): string {
  const base = limited(words(name).join('-').toLowerCase(), '-') || 'design-system';
  return NPM_RESERVED.has(base) ? `${base}-design-system` : base;
}

/** A valid pub.dev package name: lowercase, underscores, starts with a letter, not reserved. */
export function dartPackageName(name: string): string {
  let base = limited(words(name).join('_').toLowerCase(), '_') || 'design_system';
  if (/^\d/.test(base)) base = `ds_${base}`;
  return DART_PACKAGE_RESERVED.has(base) ? `${base}_design_system` : base;
}

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

/**
 * One path segment that works on every system. Letters of any script stay, because a folder named
 * in Nepali is fine. Slashes, dots at the ends, control characters and Windows device names go.
 */
export function safeFileName(name: string, fallback = 'design-system'): string {
  const cleaned = Array.from(
    name
      .normalize('NFC')
      .replace(/[^\p{L}\p{N}\p{M}._ -]+/gu, '-')
      .replace(/\s+/g, '-')
      .replace(/\.{2,}/g, '.')
      .replace(/-{2,}/g, '-'),
  )
    .slice(0, MAX_FILE_NAME)
    .join('')
    .replace(/^[-._]+|[-._]+$/g, '');
  if (!cleaned) return fallback;
  const stem = cleaned.split('.')[0] ?? cleaned;
  return WINDOWS_RESERVED.test(stem) ? `${stem}-file${cleaned.slice(stem.length)}` : cleaned;
}
