import 'dart:ui' show lerpDouble;

import 'package:material_ui/material_ui.dart';

import '../tokens/breakpoint.dart';
import '../tokens/breakpoints.dart';
import '../tokens/components.dart';
import '../tokens/radius.dart';
import '../tokens/shadows.dart';
import '../tokens/spacing.dart';
import 'color_theme.dart';
import 'component_theme.dart';

/// Spacing steps of the design, for code that wants to change them per theme.
@immutable
class DsSpacingTheme extends ThemeExtension<DsSpacingTheme> {
  const DsSpacingTheme({
    required this.space2xs,
    required this.spaceXs,
    required this.spaceSm,
    required this.spaceMd,
    required this.spaceLg,
    required this.spaceXl,
    required this.space2xl,
    required this.space3xl,
  });

  static const DsSpacingTheme standard = DsSpacingTheme(
    space2xs: DsSpacing.space2xs,
    spaceXs: DsSpacing.spaceXs,
    spaceSm: DsSpacing.spaceSm,
    spaceMd: DsSpacing.spaceMd,
    spaceLg: DsSpacing.spaceLg,
    spaceXl: DsSpacing.spaceXl,
    space2xl: DsSpacing.space2xl,
    space3xl: DsSpacing.space3xl,
  );

  final double space2xs;
  final double spaceXs;
  final double spaceSm;
  final double spaceMd;
  final double spaceLg;
  final double spaceXl;
  final double space2xl;
  final double space3xl;

  @override
  DsSpacingTheme copyWith({
    double? space2xs,
    double? spaceXs,
    double? spaceSm,
    double? spaceMd,
    double? spaceLg,
    double? spaceXl,
    double? space2xl,
    double? space3xl,
  }) {
    return DsSpacingTheme(
      space2xs: space2xs ?? this.space2xs,
      spaceXs: spaceXs ?? this.spaceXs,
      spaceSm: spaceSm ?? this.spaceSm,
      spaceMd: spaceMd ?? this.spaceMd,
      spaceLg: spaceLg ?? this.spaceLg,
      spaceXl: spaceXl ?? this.spaceXl,
      space2xl: space2xl ?? this.space2xl,
      space3xl: space3xl ?? this.space3xl,
    );
  }

  @override
  DsSpacingTheme lerp(DsSpacingTheme? other, double t) {
    if (other == null) return this;
    double mix(double a, double b) => lerpDouble(a, b, t)!;
    return DsSpacingTheme(
      space2xs: mix(space2xs, other.space2xs),
      spaceXs: mix(spaceXs, other.spaceXs),
      spaceSm: mix(spaceSm, other.spaceSm),
      spaceMd: mix(spaceMd, other.spaceMd),
      spaceLg: mix(spaceLg, other.spaceLg),
      spaceXl: mix(spaceXl, other.spaceXl),
      space2xl: mix(space2xl, other.space2xl),
      space3xl: mix(space3xl, other.space3xl),
    );
  }
}

/// Corner radii of the design. [radiusFull] is large enough for a pill.
@immutable
class DsRadiusTheme extends ThemeExtension<DsRadiusTheme> {
  const DsRadiusTheme({
    required this.radiusNone,
    required this.radiusSm,
    required this.radiusMd,
    required this.radiusLg,
    required this.radiusFull,
  });

  static const DsRadiusTheme standard = DsRadiusTheme(
    radiusNone: DsRadius.radiusNone,
    radiusSm: DsRadius.radiusSm,
    radiusMd: DsRadius.radiusMd,
    radiusLg: DsRadius.radiusLg,
    radiusFull: DsRadius.radiusFull,
  );

  final double radiusNone;
  final double radiusSm;
  final double radiusMd;
  final double radiusLg;
  final double radiusFull;

  @override
  DsRadiusTheme copyWith({
    double? radiusNone,
    double? radiusSm,
    double? radiusMd,
    double? radiusLg,
    double? radiusFull,
  }) {
    return DsRadiusTheme(
      radiusNone: radiusNone ?? this.radiusNone,
      radiusSm: radiusSm ?? this.radiusSm,
      radiusMd: radiusMd ?? this.radiusMd,
      radiusLg: radiusLg ?? this.radiusLg,
      radiusFull: radiusFull ?? this.radiusFull,
    );
  }

  @override
  DsRadiusTheme lerp(DsRadiusTheme? other, double t) {
    if (other == null) return this;
    double mix(double a, double b) => lerpDouble(a, b, t)!;
    return DsRadiusTheme(
      radiusNone: mix(radiusNone, other.radiusNone),
      radiusSm: mix(radiusSm, other.radiusSm),
      radiusMd: mix(radiusMd, other.radiusMd),
      radiusLg: mix(radiusLg, other.radiusLg),
      radiusFull: mix(radiusFull, other.radiusFull),
    );
  }
}

/// Shadow levels of the design.
@immutable
class DsShadowTheme extends ThemeExtension<DsShadowTheme> {
  const DsShadowTheme({
    required this.shadowNone,
    required this.shadowSm,
    required this.shadowMd,
    required this.shadowLg,
  });

  static const DsShadowTheme standard = DsShadowTheme(
    shadowNone: DsShadows.shadowNone,
    shadowSm: DsShadows.shadowSm,
    shadowMd: DsShadows.shadowMd,
    shadowLg: DsShadows.shadowLg,
  );

  final List<BoxShadow> shadowNone;
  final List<BoxShadow> shadowSm;
  final List<BoxShadow> shadowMd;
  final List<BoxShadow> shadowLg;

  @override
  DsShadowTheme copyWith({
    List<BoxShadow>? shadowNone,
    List<BoxShadow>? shadowSm,
    List<BoxShadow>? shadowMd,
    List<BoxShadow>? shadowLg,
  }) {
    return DsShadowTheme(
      shadowNone: shadowNone ?? this.shadowNone,
      shadowSm: shadowSm ?? this.shadowSm,
      shadowMd: shadowMd ?? this.shadowMd,
      shadowLg: shadowLg ?? this.shadowLg,
    );
  }

  @override
  DsShadowTheme lerp(DsShadowTheme? other, double t) {
    if (other == null) return this;
    List<BoxShadow> mix(List<BoxShadow> a, List<BoxShadow> b) {
      return BoxShadow.lerpList(a, b, t) ?? const <BoxShadow>[];
    }

    return DsShadowTheme(
      shadowNone: mix(shadowNone, other.shadowNone),
      shadowSm: mix(shadowSm, other.shadowSm),
      shadowMd: mix(shadowMd, other.shadowMd),
      shadowLg: mix(shadowLg, other.shadowLg),
    );
  }
}

/// The layout grid of every breakpoint. Grids cannot be blended, so a
/// transition switches at the halfway point.
@immutable
class DsGridTheme extends ThemeExtension<DsGridTheme> {
  const DsGridTheme({required this.breakpoints});

  static const DsGridTheme standard = DsGridTheme(
    breakpoints: DsBreakpoints.all,
  );

  /// Sorted by [DsBreakpoint.minWidth].
  final List<DsBreakpoint> breakpoints;

  @override
  DsGridTheme copyWith({List<DsBreakpoint>? breakpoints}) {
    return DsGridTheme(breakpoints: breakpoints ?? this.breakpoints);
  }

  @override
  DsGridTheme lerp(DsGridTheme? other, double t) {
    if (other == null) return this;
    return t < 0.5 ? this : other;
  }
}

/// Reads the design from the closest [Theme].
///
/// Each getter falls back to the design's own values, so widgets also work
/// under a theme that was not made with `DsTheme`.
extension DsThemeContext on BuildContext {
  DsColorScheme get dsColors {
    final theme = Theme.of(this);
    return theme.extension<DsColorScheme>() ??
        (theme.brightness == Brightness.dark
            ? DsColorScheme.dark
            : DsColorScheme.light);
  }

  DsSpacingTheme get dsSpacing {
    return Theme.of(this).extension<DsSpacingTheme>() ??
        DsSpacingTheme.standard;
  }

  DsRadiusTheme get dsRadius {
    return Theme.of(this).extension<DsRadiusTheme>() ?? DsRadiusTheme.standard;
  }

  DsShadowTheme get dsShadows {
    return Theme.of(this).extension<DsShadowTheme>() ?? DsShadowTheme.standard;
  }

  DsGridTheme get dsGrid {
    return Theme.of(this).extension<DsGridTheme>() ?? DsGridTheme.standard;
  }

  DsComponentTheme get dsComponents {
    return Theme.of(this).extension<DsComponentTheme>() ??
        DsComponents.standard;
  }

  /// The breakpoint for the width of the screen.
  DsBreakpoint get breakpoint {
    return DsBreakpoint.forWidth(
      MediaQuery.sizeOf(this).width,
      dsGrid.breakpoints,
    );
  }
}
