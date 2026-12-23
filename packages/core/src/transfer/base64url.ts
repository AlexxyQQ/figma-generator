const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BITS_PER_CHARACTER = 6;
const BITS_PER_BYTE = 8;
const BYTE_MASK = 0xff;

/** Written by hand because `btoa` and `Buffer` are not available in every place this code runs. */
export function toBase64Url(bytes: number[]): string {
  let text = '';
  let buffer = 0;
  let bufferedBits = 0;
  for (const byte of bytes) {
    buffer = (buffer << BITS_PER_BYTE) | byte;
    bufferedBits += BITS_PER_BYTE;
    while (bufferedBits >= BITS_PER_CHARACTER) {
      bufferedBits -= BITS_PER_CHARACTER;
      text += ALPHABET[(buffer >> bufferedBits) & (ALPHABET.length - 1)];
    }
    buffer &= (1 << bufferedBits) - 1;
  }
  if (bufferedBits > 0)
    text += ALPHABET[(buffer << (BITS_PER_CHARACTER - bufferedBits)) & (ALPHABET.length - 1)];
  return text;
}

/** Returns null when the text has a character outside the alphabet or an impossible length. */
export function fromBase64Url(text: string): number[] | null {
  if (text.length % 4 === 1) return null;
  const bytes: number[] = [];
  let buffer = 0;
  let bufferedBits = 0;
  for (const character of text) {
    const value = ALPHABET.indexOf(character);
    if (value === -1) return null;
    buffer = (buffer << BITS_PER_CHARACTER) | value;
    bufferedBits += BITS_PER_CHARACTER;
    if (bufferedBits >= BITS_PER_BYTE) {
      bufferedBits -= BITS_PER_BYTE;
      bytes.push((buffer >> bufferedBits) & BYTE_MASK);
      buffer &= (1 << bufferedBits) - 1;
    }
  }
  return bytes;
}
