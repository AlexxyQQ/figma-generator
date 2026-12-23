import type { SemanticRole } from '../schema';

/** WCAG 2 AA for normal text. */
export const TEXT_RATIO = 4.5;
/** WCAG 2 AA for borders, icons and other non-text parts. */
export const NON_TEXT_RATIO = 3;

const PAGE_SURFACES: SemanticRole[] = ['background', 'surface', 'surfaceRaised', 'surfaceSunken'];

export interface ContrastRule {
  foreground: SemanticRole;
  backgrounds: SemanticRole[];
  required: number;
}

export const CONTRAST_RULES: ContrastRule[] = [
  { foreground: 'text', backgrounds: [...PAGE_SURFACES, 'dangerSubtle'], required: TEXT_RATIO },
  { foreground: 'textMuted', backgrounds: PAGE_SURFACES, required: TEXT_RATIO },
  { foreground: 'primaryText', backgrounds: PAGE_SURFACES, required: TEXT_RATIO },
  {
    foreground: 'dangerText',
    backgrounds: [...PAGE_SURFACES, 'dangerSubtle'],
    required: TEXT_RATIO,
  },
  { foreground: 'successText', backgrounds: PAGE_SURFACES, required: TEXT_RATIO },
  { foreground: 'borderStrong', backgrounds: ['background', 'surface'], required: NON_TEXT_RATIO },
  // The border of an input in its error state.
  { foreground: 'danger', backgrounds: ['background', 'surface'], required: NON_TEXT_RATIO },
  {
    foreground: 'focusRing',
    backgrounds: ['background', 'surface', 'surfaceSunken'],
    required: NON_TEXT_RATIO,
  },
  { foreground: 'onPrimary', backgrounds: ['primary', 'primaryHover'], required: TEXT_RATIO },
  { foreground: 'onPrimarySubtle', backgrounds: ['primarySubtle'], required: TEXT_RATIO },
  { foreground: 'onSecondary', backgrounds: ['secondary'], required: TEXT_RATIO },
  { foreground: 'onSecondarySubtle', backgrounds: ['secondarySubtle'], required: TEXT_RATIO },
  { foreground: 'onDanger', backgrounds: ['danger', 'dangerHover'], required: TEXT_RATIO },
  { foreground: 'onDangerSubtle', backgrounds: ['dangerSubtle'], required: TEXT_RATIO },
  { foreground: 'onWarning', backgrounds: ['warning'], required: TEXT_RATIO },
  { foreground: 'onWarningSubtle', backgrounds: ['warningSubtle'], required: TEXT_RATIO },
  { foreground: 'onSuccess', backgrounds: ['success'], required: TEXT_RATIO },
  { foreground: 'onSuccessSubtle', backgrounds: ['successSubtle'], required: TEXT_RATIO },
  { foreground: 'onInfo', backgrounds: ['info'], required: TEXT_RATIO },
  { foreground: 'onInfoSubtle', backgrounds: ['infoSubtle'], required: TEXT_RATIO },
];
