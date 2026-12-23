import 'package:material_ui/material_ui.dart';

import '../tokens/components.dart';
import '../tokens/typography.dart';
import 'color_theme.dart';
import 'component_theme.dart';
import 'theme_extensions.dart';

/// Light and dark [ThemeData] built from the design.
///
/// ```dart
/// MaterialApp(
///   theme: DsTheme.light(),
///   darkTheme: DsTheme.dark(),
///   builder: (context, child) => DsResponsiveText(child: child!),
/// )
/// ```
abstract final class DsTheme {
  static ThemeData light() => _build(DsColorScheme.light, Brightness.light);

  static ThemeData dark() => _build(DsColorScheme.dark, Brightness.dark);

  static ThemeData _build(DsColorScheme colors, Brightness brightness) {
    final components = DsComponents.standard;
    final textTheme = DsTypography.textTheme().apply(
      displayColor: colors.text,
      bodyColor: colors.text,
    );
    final scheme = _colorScheme(colors, brightness);
    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(components.buttonRadius),
    );
    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: scheme,
      scaffoldBackgroundColor: colors.background,
      canvasColor: colors.background,
      fontFamily: DsFonts.body,
      textTheme: textTheme,
      dividerColor: colors.border,
      focusColor: colors.focusRing,
      dividerTheme: DividerThemeData(
        color: colors.border,
        thickness: components.borderWidth,
        space: components.borderWidth,
      ),
      cardTheme: CardThemeData(
        color: colors.surfaceRaised,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(components.cardRadius),
          side: components.cardBorder
              ? BorderSide(color: colors.border, width: components.borderWidth)
              : BorderSide.none,
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: Size(0, components.buttonHeight),
          padding: EdgeInsets.symmetric(horizontal: components.controlPaddingX),
          shape: shape,
          textStyle: components.buttonText,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: Size(0, components.buttonHeight),
          padding: EdgeInsets.symmetric(horizontal: components.controlPaddingX),
          shape: shape,
          side: BorderSide(
            color: colors.borderStrong,
            width: components.borderWidth,
          ),
          textStyle: components.buttonText,
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          minimumSize: Size(0, components.buttonHeight),
          padding: EdgeInsets.symmetric(horizontal: components.controlPaddingX),
          shape: shape,
          textStyle: components.buttonText,
        ),
      ),
      inputDecorationTheme: _inputTheme(colors, components),
      checkboxTheme: CheckboxThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(components.checkboxRadius),
        ),
        side: BorderSide(
          color: colors.borderStrong,
          width: components.borderWidth,
        ),
      ),
      extensions: <ThemeExtension<dynamic>>[
        colors,
        DsSpacingTheme.standard,
        DsRadiusTheme.standard,
        DsShadowTheme.standard,
        DsGridTheme.standard,
        components,
      ],
    );
  }

  static ColorScheme _colorScheme(DsColorScheme c, Brightness brightness) {
    return ColorScheme(
      brightness: brightness,
      primary: c.primary,
      onPrimary: c.onPrimary,
      primaryContainer: c.primarySubtle,
      onPrimaryContainer: c.onPrimarySubtle,
      secondary: c.secondary,
      onSecondary: c.onSecondary,
      secondaryContainer: c.secondarySubtle,
      onSecondaryContainer: c.onSecondarySubtle,
      error: c.danger,
      onError: c.onDanger,
      errorContainer: c.dangerSubtle,
      onErrorContainer: c.onDangerSubtle,
      surface: c.background,
      onSurface: c.text,
      onSurfaceVariant: c.textMuted,
      surfaceTint: const Color(0x00000000),
      surfaceContainerLowest: c.surface,
      surfaceContainerLow: c.surface,
      surfaceContainer: c.surface,
      surfaceContainerHigh: c.surfaceRaised,
      surfaceContainerHighest: c.surfaceSunken,
      outline: c.borderStrong,
      outlineVariant: c.border,
      inverseSurface: c.text,
      onInverseSurface: c.background,
    );
  }

  static InputDecorationTheme _inputTheme(
    DsColorScheme colors,
    DsComponentTheme components,
  ) {
    final radius = BorderRadius.circular(components.inputRadius);
    InputBorder border(Color color, [double? width]) {
      final side = BorderSide(
        color: color,
        width: width ?? components.borderWidth,
      );
      return switch (components.inputStyle) {
        DsInputStyle.outlined => OutlineInputBorder(
          borderRadius: radius,
          borderSide: side,
        ),
        DsInputStyle.filled || DsInputStyle.underlined => UnderlineInputBorder(
          borderRadius: BorderRadius.vertical(top: radius.topLeft),
          borderSide: side,
        ),
      };
    }

    return InputDecorationTheme(
      filled: components.inputStyle != DsInputStyle.underlined,
      fillColor: colors.surfaceSunken,
      contentPadding: EdgeInsets.symmetric(
        horizontal: components.controlPaddingX,
      ),
      hintStyle: TextStyle(color: colors.textMuted),
      border: border(colors.borderStrong),
      enabledBorder: border(colors.borderStrong),
      focusedBorder: border(colors.focusRing, components.borderWidth * 2),
      errorBorder: border(colors.danger),
      focusedErrorBorder: border(colors.danger, components.borderWidth * 2),
      disabledBorder: border(colors.border),
    );
  }
}

/// Uses the compact text sizes of the design on phone breakpoints.
///
/// Put it in `MaterialApp.builder`, or around one screen. It leaves the other
/// parts of the theme as they are.
class DsResponsiveText extends StatelessWidget {
  const DsResponsiveText({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (!context.breakpoint.isCompact) return child;
    final theme = Theme.of(context);
    return Theme(
      data: theme.copyWith(
        textTheme: theme.textTheme.merge(
          DsTypography.textTheme(compact: true),
        ),
      ),
      child: child,
    );
  }
}
