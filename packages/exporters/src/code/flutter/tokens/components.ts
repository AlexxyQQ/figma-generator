import {
  BADGE_TYPES,
  BUTTON_STYLES,
  type ComponentLooks,
  type DesignSystem,
  type Look,
  type TextStyleName,
} from '@dsg/core';
import { assignment, call, collection, dartFile, dartName, dartNumber, docComment } from '../dart';
import { GENERATED } from '../header';

const radius = (name: string): string => `DsRadius.${dartName('radius', name)}`;
const spacing = (name: string): string => `DsSpacing.${dartName('space', name)}`;
const text = (role: TextStyleName): string => `DsTypography.${role}`;

function look(value: Look, indent: string): string {
  return call(
    'DsLook',
    [
      ...(value.fill ? [`fill: DsColorRole.${value.fill}`] : []),
      `text: DsColorRole.${value.text}`,
      ...(value.border ? [`border: DsColorRole.${value.border}`] : []),
    ],
    indent,
  );
}

/** A class of named looks, such as `DsButtonLooks(idle: ..., hover: ..., disabled: ...)`. */
function looksOf(name: string, states: Record<string, Look>, indent: string): string {
  return call(
    name,
    Object.entries(states).map(([state, value]) => `${state}: ${look(value, `${indent}  `)}`),
    indent,
  );
}

function buttonLooks({ button }: ComponentLooks, indent: string): string {
  const entries = BUTTON_STYLES.map((variant) => {
    const states = button[variant];
    const value = looksOf(
      'DsButtonLooks',
      { idle: states.default, hover: states.hover, disabled: states.disabled },
      `${indent}  `,
    );
    return `DsButtonVariant.${variant}: ${value}`;
  });
  return collection('{', '}', entries, indent);
}

function badgeLooks({ badge }: ComponentLooks, indent: string): string {
  const entries = BADGE_TYPES.map(
    (tone) => `DsBadgeTone.${tone}: ${look(badge[tone], `${indent}  `)}`,
  );
  return collection('{', '}', entries, indent);
}

function checkboxLooks(states: ComponentLooks['checkbox']['on'], indent: string): string {
  return looksOf('DsCheckboxLooks', { idle: states.default, disabled: states.disabled }, indent);
}

/** `lib/src/tokens/components.dart`: the sizes, shapes and looks of the widgets. */
export function componentsDart(designSystem: DesignSystem): string {
  const { components, looks } = designSystem;
  const i = '    ';
  const fields = [
    `controlPaddingX: ${spacing(components.controlPaddingX)}`,
    `borderWidth: ${dartNumber(components.borderWidth)}`,
    `buttonHeight: ${dartNumber(components.buttonHeight)}`,
    `buttonRadius: ${radius(components.buttonRadius)}`,
    `buttonText: ${text(components.buttonText)}`,
    `buttonLooks: ${buttonLooks(looks, i)}`,
    `inputHeight: ${dartNumber(components.inputHeight)}`,
    `inputRadius: ${radius(components.inputRadius)}`,
    `inputStyle: DsInputStyle.${components.inputStyle}`,
    `inputText: ${text(looks.text.input)}`,
    `inputLooks: ${looksOf(
      'DsInputLooks',
      {
        idle: looks.input.default,
        focus: looks.input.focus,
        error: looks.input.error,
        disabled: looks.input.disabled,
      },
      i,
    )}`,
    `checkboxRadius: ${radius(components.checkboxRadius)}`,
    `checkboxText: ${text(looks.text.checkbox)}`,
    `checkboxOff: ${checkboxLooks(looks.checkbox.off, i)}`,
    `checkboxOn: ${checkboxLooks(looks.checkbox.on, i)}`,
    `cardRadius: ${radius(components.cardRadius)}`,
    `cardPadding: ${spacing(components.cardPadding)}`,
    `cardShadow: DsShadows.${dartName('shadow', components.cardShadow)}`,
    `cardBorder: ${components.cardBorder}`,
    `cardTitleText: ${text(looks.text.cardTitle)}`,
    `cardBodyText: ${text(looks.text.cardBody)}`,
    `badgeRadius: ${radius(components.badgeRadius)}`,
    `badgeText: ${text(looks.text.badge)}`,
    `badgeLooks: ${badgeLooks(looks, i)}`,
  ];
  return dartFile(
    GENERATED,
    [
      "import '../theme/component_theme.dart';",
      "import 'colors.dart';",
      "import 'radius.dart';",
      "import 'shadows.dart';",
      "import 'spacing.dart';",
      "import 'typography.dart';",
    ],
    [
      docComment('How the widgets of this design are built: sizes, corners, text and colors.'),
      'abstract final class DsComponents {',
      assignment('static const DsComponentTheme standard', call('DsComponentTheme', fields, '  ')),
      '}',
    ].join('\n'),
  );
}
