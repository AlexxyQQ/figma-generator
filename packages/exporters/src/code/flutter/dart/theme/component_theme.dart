import 'dart:ui' show lerpDouble;

import 'package:material_ui/material_ui.dart';

import '../tokens/colors.dart';
import 'color_theme.dart';

enum DsButtonVariant { primary, secondary, outline, ghost, danger }

enum DsBadgeTone { neutral, brand, success, warning, danger, info }

enum DsInputStyle {
  /// A border all around the field.
  outlined,

  /// A filled field with a line at the bottom.
  filled,

  /// Only a line at the bottom.
  underlined,
}

/// Which color roles one part of a component uses. A null [fill] or [border]
/// draws nothing.
@immutable
class DsLook {
  const DsLook({this.fill, required this.text, this.border});

  final DsColorRole? fill;
  final DsColorRole text;
  final DsColorRole? border;

  Color? fillIn(DsColorScheme colors) => fill == null ? null : colors[fill!];

  Color textIn(DsColorScheme colors) => colors[text];

  Color? borderIn(DsColorScheme colors) {
    return border == null ? null : colors[border!];
  }
}

/// The looks of a button in each state.
@immutable
class DsButtonLooks {
  const DsButtonLooks({
    required this.idle,
    required this.hover,
    required this.disabled,
  });

  final DsLook idle;
  final DsLook hover;
  final DsLook disabled;

  /// A pressed button looks like a hovered one.
  DsLook resolve(Set<WidgetState> states) {
    if (states.contains(WidgetState.disabled)) return disabled;
    if (states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed)) {
      return hover;
    }
    return idle;
  }
}

/// The looks of a text field in each state.
@immutable
class DsInputLooks {
  const DsInputLooks({
    required this.idle,
    required this.focus,
    required this.error,
    required this.disabled,
  });

  final DsLook idle;
  final DsLook focus;
  final DsLook error;
  final DsLook disabled;

  DsLook resolve(Set<WidgetState> states) {
    if (states.contains(WidgetState.disabled)) return disabled;
    if (states.contains(WidgetState.error)) return error;
    if (states.contains(WidgetState.focused)) return focus;
    return idle;
  }
}

/// The looks of a checkbox that is on or off.
@immutable
class DsCheckboxLooks {
  const DsCheckboxLooks({required this.idle, required this.disabled});

  final DsLook idle;
  final DsLook disabled;

  DsLook resolve(Set<WidgetState> states) {
    return states.contains(WidgetState.disabled) ? disabled : idle;
  }
}

/// Sizes, shapes, text and colors the widgets of this design are built from.
///
/// Sizes and corners blend during a theme animation. Looks and styles switch
/// at the halfway point.
@immutable
class DsComponentTheme extends ThemeExtension<DsComponentTheme> {
  const DsComponentTheme({
    required this.controlPaddingX,
    required this.borderWidth,
    required this.buttonHeight,
    required this.buttonRadius,
    required this.buttonText,
    required this.buttonLooks,
    required this.inputHeight,
    required this.inputRadius,
    required this.inputStyle,
    required this.inputText,
    required this.inputLooks,
    required this.checkboxRadius,
    required this.checkboxText,
    required this.checkboxOff,
    required this.checkboxOn,
    required this.cardRadius,
    required this.cardPadding,
    required this.cardShadow,
    required this.cardBorder,
    required this.cardTitleText,
    required this.cardBodyText,
    required this.badgeRadius,
    required this.badgeText,
    required this.badgeLooks,
  });

  final double controlPaddingX;
  final double borderWidth;

  final double buttonHeight;
  final double buttonRadius;
  final TextStyle buttonText;
  final Map<DsButtonVariant, DsButtonLooks> buttonLooks;

  final double inputHeight;
  final double inputRadius;
  final DsInputStyle inputStyle;
  final TextStyle inputText;
  final DsInputLooks inputLooks;

  final double checkboxRadius;
  final TextStyle checkboxText;
  final DsCheckboxLooks checkboxOff;
  final DsCheckboxLooks checkboxOn;

  final double cardRadius;
  final double cardPadding;
  final List<BoxShadow> cardShadow;

  /// Whether a card has an outline.
  final bool cardBorder;
  final TextStyle cardTitleText;
  final TextStyle cardBodyText;

  final double badgeRadius;
  final TextStyle badgeText;
  final Map<DsBadgeTone, DsLook> badgeLooks;

  @override
  DsComponentTheme copyWith({
    double? controlPaddingX,
    double? borderWidth,
    double? buttonHeight,
    double? buttonRadius,
    TextStyle? buttonText,
    Map<DsButtonVariant, DsButtonLooks>? buttonLooks,
    double? inputHeight,
    double? inputRadius,
    DsInputStyle? inputStyle,
    TextStyle? inputText,
    DsInputLooks? inputLooks,
    double? checkboxRadius,
    TextStyle? checkboxText,
    DsCheckboxLooks? checkboxOff,
    DsCheckboxLooks? checkboxOn,
    double? cardRadius,
    double? cardPadding,
    List<BoxShadow>? cardShadow,
    bool? cardBorder,
    TextStyle? cardTitleText,
    TextStyle? cardBodyText,
    double? badgeRadius,
    TextStyle? badgeText,
    Map<DsBadgeTone, DsLook>? badgeLooks,
  }) {
    return DsComponentTheme(
      controlPaddingX: controlPaddingX ?? this.controlPaddingX,
      borderWidth: borderWidth ?? this.borderWidth,
      buttonHeight: buttonHeight ?? this.buttonHeight,
      buttonRadius: buttonRadius ?? this.buttonRadius,
      buttonText: buttonText ?? this.buttonText,
      buttonLooks: buttonLooks ?? this.buttonLooks,
      inputHeight: inputHeight ?? this.inputHeight,
      inputRadius: inputRadius ?? this.inputRadius,
      inputStyle: inputStyle ?? this.inputStyle,
      inputText: inputText ?? this.inputText,
      inputLooks: inputLooks ?? this.inputLooks,
      checkboxRadius: checkboxRadius ?? this.checkboxRadius,
      checkboxText: checkboxText ?? this.checkboxText,
      checkboxOff: checkboxOff ?? this.checkboxOff,
      checkboxOn: checkboxOn ?? this.checkboxOn,
      cardRadius: cardRadius ?? this.cardRadius,
      cardPadding: cardPadding ?? this.cardPadding,
      cardShadow: cardShadow ?? this.cardShadow,
      cardBorder: cardBorder ?? this.cardBorder,
      cardTitleText: cardTitleText ?? this.cardTitleText,
      cardBodyText: cardBodyText ?? this.cardBodyText,
      badgeRadius: badgeRadius ?? this.badgeRadius,
      badgeText: badgeText ?? this.badgeText,
      badgeLooks: badgeLooks ?? this.badgeLooks,
    );
  }

  @override
  DsComponentTheme lerp(DsComponentTheme? other, double t) {
    if (other == null) return this;
    final first = t < 0.5;
    double mix(double a, double b) => lerpDouble(a, b, t)!;
    TextStyle text(TextStyle a, TextStyle b) => TextStyle.lerp(a, b, t)!;
    return DsComponentTheme(
      controlPaddingX: mix(controlPaddingX, other.controlPaddingX),
      borderWidth: mix(borderWidth, other.borderWidth),
      buttonHeight: mix(buttonHeight, other.buttonHeight),
      buttonRadius: mix(buttonRadius, other.buttonRadius),
      buttonText: text(buttonText, other.buttonText),
      buttonLooks: first ? buttonLooks : other.buttonLooks,
      inputHeight: mix(inputHeight, other.inputHeight),
      inputRadius: mix(inputRadius, other.inputRadius),
      inputStyle: first ? inputStyle : other.inputStyle,
      inputText: text(inputText, other.inputText),
      inputLooks: first ? inputLooks : other.inputLooks,
      checkboxRadius: mix(checkboxRadius, other.checkboxRadius),
      checkboxText: text(checkboxText, other.checkboxText),
      checkboxOff: first ? checkboxOff : other.checkboxOff,
      checkboxOn: first ? checkboxOn : other.checkboxOn,
      cardRadius: mix(cardRadius, other.cardRadius),
      cardPadding: mix(cardPadding, other.cardPadding),
      cardShadow:
          BoxShadow.lerpList(cardShadow, other.cardShadow, t) ??
          const <BoxShadow>[],
      cardBorder: first ? cardBorder : other.cardBorder,
      cardTitleText: text(cardTitleText, other.cardTitleText),
      cardBodyText: text(cardBodyText, other.cardBodyText),
      badgeRadius: mix(badgeRadius, other.badgeRadius),
      badgeText: text(badgeText, other.badgeText),
      badgeLooks: first ? badgeLooks : other.badgeLooks,
    );
  }
}
