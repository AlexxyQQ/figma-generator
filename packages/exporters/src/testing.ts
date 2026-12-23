import { type DesignDocument, type DesignSystem, DOCUMENT_VERSION, generate } from '@dsg/core';
import { PRESETS } from '@dsg/presets';

/** Every style with every one of its variants, for tests that must cover all of them. */
export function everyDesign(name = 'Test design'): { label: string; designSystem: DesignSystem }[] {
  return PRESETS.flatMap((preset) =>
    preset.variants.map((variant) => {
      const document: DesignDocument = {
        schemaVersion: DOCUMENT_VERSION,
        name,
        presetId: preset.id,
        variantId: variant.id,
        presetVersion: preset.version,
        changes: {},
      };
      return { label: `${preset.id}/${variant.id}`, designSystem: generate(preset, document) };
    }),
  );
}

/** Text that breaks code, markup and paths when it is placed in them as it is. */
export const HOSTILE_TEXT = [
  `He said "hi" and 'bye'`,
  // biome-ignore lint/suspicious/noTemplateCurlyInString: the text is what the tests are about
  'cost: $5 and ${danger} and $name',
  '</script><script>alert(1)</script>',
  '*/ body { display: none } /*',
  'back`tick`s and ``double``',
  'emoji 🎨 and 👨‍👩‍👧',
  'rtl \u202e\u2066mark\u200f\u061c',
  'line one\nline two\r\nline three\u2028four',
  'tab\there \u0000 null',
  'lone \ud800 surrogate',
  '{{ template }} <!-- comment --> ]]> --> \\ \\n',
  'नेपाली डिजाइन',
  '- list # heading | table [link](x) *bold* _it_',
];
