import 'package:design_system/design_system.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  group('colors', () {
    test('the light and dark schemes list the same roles as the constants', () {
      for (final role in DsColorRole.values) {
        expect(DsColorScheme.light[role], isA<Color>(), reason: role.name);
        expect(DsColorScheme.dark[role], isA<Color>(), reason: role.name);
      }
      expect(DsColorScheme.light.primary, DsColors.primary);
      expect(DsColorScheme.dark.primary, DsColorsDark.primary);
      expect(DsColorScheme.light.background, DsColors.background);
      expect(DsColorScheme.dark.background, DsColorsDark.background);
    });

    test('copyWith changes only what it is given', () {
      const pink = Color(0xFFFF00FF);
      final changed = DsColorScheme.light.copyWith(primary: pink);
      expect(changed.primary, pink);
      for (final role in DsColorRole.values) {
        if (role == DsColorRole.primary) continue;
        expect(changed[role], DsColorScheme.light[role], reason: role.name);
      }
    });

    test('lerp reaches both ends and blends in between', () {
      final light = DsColorScheme.light;
      final dark = DsColorScheme.dark;
      for (final role in DsColorRole.values) {
        expect(light.lerp(dark, 0)[role], light[role], reason: role.name);
        expect(light.lerp(dark, 1)[role], dark[role], reason: role.name);
      }
      expect(
        light.lerp(dark, 0.5).background,
        Color.lerp(light.background, dark.background, 0.5),
      );
      expect(light.lerp(null, 0.5), same(light));
    });
  });

  group('theme extensions', () {
    test('spacing lerp and copyWith', () {
      const standard = DsSpacingTheme.standard;
      final doubled = standard.copyWith(spaceMd: standard.spaceMd * 2);
      expect(doubled.spaceMd, standard.spaceMd * 2);
      expect(doubled.spaceSm, standard.spaceSm);
      expect(
        standard.lerp(doubled, 0.5).spaceMd,
        closeTo(standard.spaceMd * 1.5, 1e-9),
      );
    });

    test('radius lerp and copyWith', () {
      const standard = DsRadiusTheme.standard;
      final changed = standard.copyWith(radiusSm: 100);
      expect(changed.radiusSm, 100);
      expect(changed.radiusMd, standard.radiusMd);
      expect(standard.lerp(changed, 1).radiusSm, 100);
      expect(standard.lerp(changed, 0).radiusSm, standard.radiusSm);
    });

    test('shadows lerp and copyWith', () {
      const standard = DsShadowTheme.standard;
      final changed = standard.copyWith(shadowSm: const <BoxShadow>[]);
      expect(changed.shadowSm, isEmpty);
      expect(changed.shadowMd, standard.shadowMd);
      // A shadow that goes away shrinks to nothing under its box.
      final gone = standard.lerp(changed, 1).shadowSm;
      expect(gone.every((shadow) => shadow.blurRadius == 0), isTrue);
      expect(gone.every((shadow) => shadow.offset == Offset.zero), isTrue);
      expect(standard.lerp(changed, 0).shadowSm, standard.shadowSm);
    });

    test('a grid switches at the halfway point', () {
      const a = DsGridTheme.standard;
      final b = a.copyWith(breakpoints: [a.breakpoints.first]);
      expect(a.lerp(b, 0.4), same(a));
      expect(a.lerp(b, 0.6), same(b));
    });

    test('components keep the theme through copyWith and lerp', () {
      final standard = DsComponents.standard;
      final taller = standard.copyWith(
        buttonHeight: standard.buttonHeight + 10,
      );
      expect(taller.buttonHeight, standard.buttonHeight + 10);
      expect(taller.cardRadius, standard.cardRadius);
      expect(
        standard.lerp(taller, 0.5).buttonHeight,
        closeTo(standard.buttonHeight + 5, 1e-9),
      );
      expect(standard.lerp(taller, 1).buttonHeight, taller.buttonHeight);
    });
  });

  group('breakpoints', () {
    test('are sorted and start at zero', () {
      final widths = DsBreakpoints.all.map((b) => b.minWidth).toList();
      expect(widths.first, 0);
      expect(widths, orderedEquals([...widths]..sort()));
    });

    test('forWidth picks the last breakpoint that has started', () {
      for (final breakpoint in DsBreakpoints.all) {
        expect(
          DsBreakpoint.forWidth(breakpoint.minWidth, DsBreakpoints.all),
          breakpoint,
        );
        expect(
          DsBreakpoint.forWidth(breakpoint.minWidth + 0.5, DsBreakpoints.all),
          breakpoint,
        );
      }
      expect(
        DsBreakpoint.forWidth(100000, DsBreakpoints.all),
        DsBreakpoints.all.last,
      );
    });
  });

  group('typography', () {
    test('a line height is a multiple of the font size', () {
      for (final style in [
        DsTypography.display,
        DsTypography.headingLg,
        DsTypography.bodyMd,
        DsTypography.caption,
      ]) {
        expect(style.height, greaterThan(0.5));
        expect(style.height, lessThan(4));
      }
    });

    test('compact sizes are never larger than the regular ones', () {
      final regular = DsTypography.textTheme();
      final compact = DsTypography.textTheme(compact: true);
      expect(
        compact.displayLarge!.fontSize,
        lessThanOrEqualTo(regular.displayLarge!.fontSize!),
      );
      expect(compact.bodyMedium!.fontSize, regular.bodyMedium!.fontSize);
    });
  });

  group('theme', () {
    test('the light theme uses the light colors', () {
      final theme = DsTheme.light();
      expect(theme.brightness, Brightness.light);
      expect(theme.colorScheme.primary, DsColors.primary);
      expect(theme.colorScheme.error, DsColors.danger);
      expect(theme.scaffoldBackgroundColor, DsColors.background);
      expect(theme.extension<DsColorScheme>(), DsColorScheme.light);
    });

    test('the dark theme uses the dark colors', () {
      final theme = DsTheme.dark();
      expect(theme.brightness, Brightness.dark);
      expect(theme.colorScheme.primary, DsColorsDark.primary);
      expect(theme.scaffoldBackgroundColor, DsColorsDark.background);
    });

    test('the text theme follows the design', () {
      final text = DsTheme.light().textTheme;
      expect(text.bodyMedium!.fontSize, DsTypography.bodyMd.fontSize);
      expect(text.bodyMedium!.height, DsTypography.bodyMd.height);
      expect(text.bodyMedium!.color, DsColors.text);
      expect(text.bodyMedium!.fontFamily, DsTypography.bodyMd.fontFamily);
    });

    test('every extension is registered', () {
      final theme = DsTheme.light();
      expect(theme.extension<DsSpacingTheme>(), isNotNull);
      expect(theme.extension<DsRadiusTheme>(), isNotNull);
      expect(theme.extension<DsShadowTheme>(), isNotNull);
      expect(theme.extension<DsGridTheme>(), isNotNull);
      expect(theme.extension<DsComponentTheme>(), isNotNull);
    });
  });

  testWidgets('context getters fall back to the design without DsTheme', (
    tester,
  ) async {
    late BuildContext context;
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData.dark(),
        home: Builder(
          builder: (inner) {
            context = inner;
            return const SizedBox();
          },
        ),
      ),
    );
    expect(context.dsColors, DsColorScheme.dark);
    expect(context.dsSpacing, DsSpacingTheme.standard);
    expect(context.breakpoint, isA<DsBreakpoint>());
  });

  testWidgets('DsResponsiveText uses compact sizes on a phone only', (
    tester,
  ) async {
    Future<double?> bodyLargeSize(Size size) async {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      double? result;
      await tester.pumpWidget(
        MaterialApp(
          theme: DsTheme.light(),
          home: DsResponsiveText(
            child: Builder(
              builder: (context) {
                result = Theme.of(context).textTheme.displayLarge?.fontSize;
                return const SizedBox();
              },
            ),
          ),
        ),
      );
      return result;
    }

    addTearDown(tester.view.reset);
    final phone = await bodyLargeSize(const Size(360, 800));
    final desktop = await bodyLargeSize(const Size(1400, 900));
    expect(phone, DsTypography.textTheme(compact: true).displayLarge!.fontSize);
    expect(desktop, DsTypography.textTheme().displayLarge!.fontSize);
  });
}
