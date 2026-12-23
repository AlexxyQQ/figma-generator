import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { zipFiles } from './zip';

const files = [
  { path: 'README.md', content: '# Hi\n' },
  { path: 'src/tokens.css', content: ':root { --a: 1; }\nनेपाली 🎨\n' },
];

describe('zipFiles', () => {
  it('puts every file in one folder and keeps the text', () => {
    const unzipped = unzipSync(zipFiles(files, 'My design'));
    expect(Object.keys(unzipped).sort()).toEqual([
      'My-design/README.md',
      'My-design/src/tokens.css',
    ]);
    expect(strFromU8(unzipped['My-design/src/tokens.css'] ?? new Uint8Array())).toBe(
      files[1]?.content,
    );
  });

  it('gives the same bytes every time', () => {
    expect(zipFiles(files, 'x')).toEqual(zipFiles(files, 'x'));
  });

  it('names the folder safely', () => {
    const names = Object.keys(unzipSync(zipFiles(files, '../../CON')));
    expect(names.every((name) => name.startsWith('CON-file/'))).toBe(true);
    expect(Object.keys(unzipSync(zipFiles(files, '')))[0]).toMatch(/^design-system\//);
  });

  it.each(['../x', '/abs', 'a//b', './a', 'a/../b', 'a\\b', ''])('refuses the path %j', (path) => {
    expect(() => zipFiles([{ path, content: '' }], 'x')).toThrow(/safe path/);
  });

  it('refuses the same path twice', () => {
    expect(() => zipFiles([files[0], files[0]].filter(Boolean) as typeof files, 'x')).toThrow(
      /twice/,
    );
  });
});
