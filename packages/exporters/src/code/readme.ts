import type { DesignSystem } from '@dsg/core';
import { markdownCode, markdownText } from './safe-text';
import type { ExportFile } from './target';

export interface ReadmeGuide {
  /** What the files are, such as "CSS variables". */
  title: string;
  /** One or two sentences about what is inside. */
  about: string;
  /** Steps in order. Plain Markdown, already safe. */
  install: readonly string[];
  usage: { language: string; code: string };
}

function fontLines({ typography }: DesignSystem): string[] {
  const slotsByFont = new Map<string, string[]>();
  for (const [slot, { name }] of Object.entries(typography.families)) {
    slotsByFont.set(name, [...(slotsByFont.get(name) ?? []), slot]);
  }
  return [...slotsByFont].map(([name, slots]) => `- ${markdownCode(name)} for ${slots.join(', ')}`);
}

function codeBlock(language: string, code: string): string {
  const longestRun = Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longestRun + 1);
  return `${fence}${language}\n${code}\n${fence}`;
}

/** The `README.md` every export carries. Each target only fills in its own steps. */
export function readmeFor(designSystem: DesignSystem, guide: ReadmeGuide): ExportFile {
  const { name, disclaimer } = designSystem.meta;
  const sections = [
    `# ${markdownText(name)}: ${guide.title}`,
    guide.about,
    ['## Install', ...guide.install.map((step, index) => `${index + 1}. ${step}`)].join('\n'),
    ['## Use', codeBlock(guide.usage.language, guide.usage.code)].join('\n\n'),
    [
      '## Fonts',
      'The font files are not part of this export. Install them, or load them from Google Fonts, or text will fall back to a default font:',
      fontLines(designSystem).join('\n'),
    ].join('\n\n'),
    disclaimer ? ['## About this style', markdownText(disclaimer)].join('\n\n') : '',
  ];
  return { path: 'README.md', content: `${sections.filter(Boolean).join('\n\n')}\n` };
}
