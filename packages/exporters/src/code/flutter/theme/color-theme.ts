import { SEMANTIC_ROLES } from '@dsg/core';
import { dartFile } from '../dart';
import { GENERATED } from '../header';

const lines = (template: (role: string) => string, indent = '    '): string =>
  SEMANTIC_ROLES.map((role) => `${indent}${template(role)}`).join('\n');

/** `lib/src/theme/color_theme.dart`. The roles are fixed, so only the class body is generated. */
export function colorThemeDart(): string {
  return dartFile(
    GENERATED,
    ["import 'package:material_ui/material_ui.dart';", '', "import '../tokens/colors.dart';"],
    `/// Every color role of the design, for the current theme.
///
/// Read it with \`context.dsColors\`. [DsColorScheme.light] and
/// [DsColorScheme.dark] hold the two modes.
@immutable
class DsColorScheme extends ThemeExtension<DsColorScheme> {
  const DsColorScheme({
${lines((role) => `required this.${role},`)}
  });

  static const DsColorScheme light = DsColorScheme(
${lines((role) => `${role}: DsColors.${role},`)}
  );

  static const DsColorScheme dark = DsColorScheme(
${lines((role) => `${role}: DsColorsDark.${role},`)}
  );

${lines((role) => `final Color ${role};`, '  ')}

  /// The color of [role].
  Color operator [](DsColorRole role) {
    return switch (role) {
${lines((role) => `DsColorRole.${role} => ${role},`, '      ')}
    };
  }

  @override
  DsColorScheme copyWith({
${lines((role) => `Color? ${role},`)}
  }) {
    return DsColorScheme(
${lines((role) => `${role}: ${role} ?? this.${role},`, '      ')}
    );
  }

  @override
  DsColorScheme lerp(DsColorScheme? other, double t) {
    if (other == null) return this;
    Color mix(Color a, Color b) => Color.lerp(a, b, t)!;
    return DsColorScheme(
${lines((role) => `${role}: mix(${role}, other.${role}),`, '      ')}
    );
  }
}`,
  );
}
