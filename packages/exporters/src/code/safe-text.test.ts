import { describe, expect, it } from 'vitest';
import { HOSTILE_TEXT } from '../testing';
import {
  dartString,
  escapeHtml,
  jsString,
  markdownCode,
  markdownText,
  oneLine,
  yamlString,
} from './safe-text';

const DIRECTION_AND_SEPARATORS = /[\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
const withoutEscapes = (literal: string): string =>
  literal.slice(1, -1).replace(/\\(?:u\{[0-9a-f]+\}|u[0-9a-f]{4}|[0-9a-f]+ |.)/g, '');

describe.each(HOSTILE_TEXT)('hostile text %j', (text) => {
  it('escapeHtml leaves no markup characters or direction marks', () => {
    const html = escapeHtml(text);
    expect(html).not.toMatch(/[<>"'`]/);
    expect(html).not.toMatch(DIRECTION_AND_SEPARATORS);
    expect(html.replace(/&(?:#x[0-9a-f]+|#\d+|[a-z]+);/g, '')).not.toContain('&');
  });

  it('jsString reads back as the same text and cannot close a script', () => {
    const literal = jsString(text);
    expect(literal).not.toMatch(/[<>\n\r\u2028\u2029]/);
    expect(literal).not.toMatch(DIRECTION_AND_SEPARATORS);
    expect(new Function(`return ${literal}`)()).toBe(repairPairs(text));
  });

  it('dartString has nothing that interpolates or ends the string', () => {
    const literal = dartString(text);
    expect(literal).toMatch(/^'.*'$/s);
    expect(withoutEscapes(literal)).not.toMatch(/['$\\\n\r]/);
    expect(literal).not.toMatch(DIRECTION_AND_SEPARATORS);
  });

  it('yamlString reads back as the same text through JSON rules', () => {
    const literal = yamlString(text);
    expect(literal).not.toMatch(/[\n\r]/);
    expect(literal).not.toMatch(DIRECTION_AND_SEPARATORS);
    expect(JSON.parse(literal)).toBe(repairPairs(text));
  });

  it('markdownText is one line with every special character escaped', () => {
    const markdown = markdownText(text);
    expect(markdown).not.toMatch(/[\n\r]/);
    expect(markdown.replace(/\\./g, '')).not.toMatch(/[`*_[\]<>|~&#()!]/);
    expect(markdown).not.toMatch(/^(?:[-+]|\d+[.)])/);
  });

  it('markdownCode uses a fence longer than any backtick run', () => {
    const code = markdownCode(text);
    const fence = /^`+/.exec(code)?.[0] ?? '';
    const runs = (oneLine(text).match(/`+/g) ?? []).map((run) => run.length);
    expect(fence.length).toBeGreaterThan(Math.max(0, ...runs));
    expect(code.endsWith(fence)).toBe(true);
  });
});

/** A half of a surrogate pair on its own is written as U+FFFD. */
function repairPairs(text: string): string {
  return text.replace(
    /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g,
    '\ufffd',
  );
}

describe('exact output', () => {
  it('escapes the characters each language cares about', () => {
    expect(escapeHtml(`a<b>&"c'`)).toBe('a&lt;b&gt;&amp;&quot;c&#39;');
    expect(jsString('a"b\\c\n</script>')).toBe('"a\\"b\\\\c\\n\\u003c/script\\u003e"');
    // biome-ignore lint/suspicious/noTemplateCurlyInString: the text is what the test is about
    expect(dartString("it's $5 ${x}\n")).toBe("'it\\'s \\$5 \\${x}\\n'");
    expect(yamlString('a: "b" # c')).toBe('"a: \\"b\\" # c"');
    expect(markdownText('1. A_B *c*')).toBe('1\\. A\\_B \\*c\\*');
    expect(markdownCode('a ` b')).toBe('`` a ` b ``');
  });
});
