import 'package:design_system/design_system.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

Widget app(Widget child, {ThemeData? theme}) {
  return MaterialApp(
    theme: theme ?? DsTheme.light(),
    home: Scaffold(body: Center(child: child)),
  );
}

void main() {
  group('DsButton', () {
    testWidgets('calls onPressed when tapped', (tester) async {
      var taps = 0;
      await tester.pumpWidget(
        app(DsButton(label: 'Save', onPressed: () => taps++)),
      );
      await tester.tap(find.text('Save'));
      expect(taps, 1);
    });

    testWidgets('does nothing when disabled', (tester) async {
      await tester.pumpWidget(
        app(const DsButton(label: 'Save', onPressed: null)),
      );
      await tester.tap(find.text('Save'), warnIfMissed: false);
      expect(
        tester.getSemantics(find.byType(DsButton)),
        matchesSemantics(
          label: 'Save',
          isButton: true,
          isEnabled: false,
          hasEnabledState: true,
        ),
      );
    });

    testWidgets('is at least 44 by 44 logical pixels', (tester) async {
      await tester.pumpWidget(
        app(DsButton(label: 'OK', onPressed: () {})),
      );
      final size = tester.getSize(find.byType(DsInteractive));
      expect(size.width, greaterThanOrEqualTo(44));
      expect(size.height, greaterThanOrEqualTo(44));
    });

    testWidgets('is a button for screen readers', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        app(DsButton(label: 'Save', onPressed: () {})),
      );
      expect(
        tester.getSemantics(find.byType(DsButton)),
        matchesSemantics(
          label: 'Save',
          isButton: true,
          isEnabled: true,
          hasEnabledState: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );
      handle.dispose();
    });

    testWidgets('Enter and Space activate the focused button', (tester) async {
      var presses = 0;
      await tester.pumpWidget(
        app(DsButton(label: 'Go', autofocus: true, onPressed: () => presses++)),
      );
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.sendKeyEvent(LogicalKeyboardKey.space);
      expect(presses, 2);
    });

    testWidgets('shows a focus ring only while focused', (tester) async {
      final node = FocusNode();
      addTearDown(node.dispose);
      await tester.pumpWidget(
        app(DsButton(label: 'Go', focusNode: node, onPressed: () {})),
      );
      DecoratedBox? ring() => tester
          .widgetList<DecoratedBox>(find.byType(DecoratedBox))
          .where((box) {
            final decoration = box.decoration;
            return decoration is BoxDecoration &&
                decoration.border?.top.color == DsColors.focusRing &&
                decoration.color == null;
          })
          .firstOrNull;

      expect(ring(), isNull);
      FocusManager.instance.highlightStrategy =
          FocusHighlightStrategy.alwaysTraditional;
      node.requestFocus();
      await tester.pump();
      expect(ring(), isNotNull);
    });

    testWidgets('uses the colors of its variant', (tester) async {
      await tester.pumpWidget(
        app(DsButton(label: 'Go', onPressed: () {})),
      );
      final box = tester.widget<DecoratedBox>(
        find
            .descendant(
              of: find.byType(DsButton),
              matching: find.byType(DecoratedBox),
            )
            .first,
      );
      expect((box.decoration as BoxDecoration).color, DsColors.primary);
    });

    testWidgets('works in the dark theme', (tester) async {
      await tester.pumpWidget(
        app(
          DsButton(label: 'Go', onPressed: () {}),
          theme: DsTheme.dark(),
        ),
      );
      final box = tester.widget<DecoratedBox>(
        find
            .descendant(
              of: find.byType(DsButton),
              matching: find.byType(DecoratedBox),
            )
            .first,
      );
      expect((box.decoration as BoxDecoration).color, DsColorsDark.primary);
    });
  });

  group('DsCheckbox', () {
    testWidgets('asks for the opposite value and tells screen readers', (
      tester,
    ) async {
      final handle = tester.ensureSemantics();
      bool? requested;
      await tester.pumpWidget(
        app(
          DsCheckbox(
            label: 'Weekly summary',
            value: false,
            onChanged: (value) => requested = value,
          ),
        ),
      );
      expect(
        tester.getSemantics(find.byType(DsCheckbox)),
        matchesSemantics(
          label: 'Weekly summary',
          hasCheckedState: true,
          isChecked: false,
          isEnabled: true,
          hasEnabledState: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );
      await tester.tap(find.text('Weekly summary'));
      expect(requested, isTrue);
      handle.dispose();
    });

    testWidgets('a checked box reports checked', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        app(DsCheckbox(label: 'On', value: true, onChanged: (_) {})),
      );
      expect(
        tester.getSemantics(find.byType(DsCheckbox)),
        matchesSemantics(
          label: 'On',
          hasCheckedState: true,
          isChecked: true,
          isEnabled: true,
          hasEnabledState: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );
      handle.dispose();
    });

    testWidgets('is at least 44 by 44 logical pixels', (tester) async {
      await tester.pumpWidget(
        app(DsCheckbox(label: '', value: false, onChanged: (_) {})),
      );
      final size = tester.getSize(find.byType(DsInteractive));
      expect(size.width, greaterThanOrEqualTo(44));
      expect(size.height, greaterThanOrEqualTo(44));
    });
  });

  group('DsInput', () {
    testWidgets('shows the label, hint and typed text', (tester) async {
      final controller = TextEditingController();
      addTearDown(controller.dispose);
      await tester.pumpWidget(
        app(
          DsInput(
            label: 'Name',
            hint: 'As on your card',
            controller: controller,
          ),
        ),
      );
      expect(find.text('Name'), findsOneWidget);
      expect(find.text('As on your card'), findsOneWidget);
      await tester.enterText(find.byType(TextField), 'Maya');
      expect(controller.text, 'Maya');
    });

    testWidgets('the text sits one control padding from the edge', (
      tester,
    ) async {
      await tester.pumpWidget(
        app(const SizedBox(width: 300, child: DsInput(label: 'Name'))),
      );
      final edge = tester.getTopLeft(find.byType(DsInput)).dx;
      final text = tester.getTopLeft(find.byType(EditableText)).dx;
      expect(
        text - edge,
        closeTo(DsComponents.standard.controlPaddingX, 0.01),
      );
    });

    testWidgets('an error replaces the hint', (tester) async {
      await tester.pumpWidget(
        app(const DsInput(label: 'Email', hint: 'Hint', errorText: 'Bad')),
      );
      expect(find.text('Bad'), findsOneWidget);
      expect(find.text('Hint'), findsNothing);
    });

    testWidgets('the field itself carries the label and the hint', (
      tester,
    ) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        app(const DsInput(label: 'Email', hint: 'Work address')),
      );
      final field = tester.getSemantics(find.byType(EditableText));
      expect(field.label, contains('Email'));
      expect(field.hint, contains('Work address'));
      handle.dispose();
    });

    testWidgets('an error is announced when it appears', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        app(const DsInput(label: 'Email', errorText: 'Enter an email')),
      );
      expect(
        tester.getSemantics(find.bySemanticsLabel('Enter an email')),
        isSemantics(isLiveRegion: true),
      );
      handle.dispose();
    });

    testWidgets('a disabled field cannot be edited', (tester) async {
      await tester.pumpWidget(
        app(const DsInput(label: 'Email', enabled: false)),
      );
      expect(tester.widget<TextField>(find.byType(TextField)).enabled, isFalse);
    });
  });

  group('DsCard and DsBadge', () {
    testWidgets('a card shows its title and content', (tester) async {
      await tester.pumpWidget(
        app(const DsCard(title: 'Members', child: Text('Three people'))),
      );
      expect(find.text('Members'), findsOneWidget);
      expect(find.text('Three people'), findsOneWidget);
    });

    testWidgets('every badge tone draws', (tester) async {
      await tester.pumpWidget(
        app(
          Column(
            children: [
              for (final tone in DsBadgeTone.values)
                DsBadge(label: tone.name, tone: tone),
            ],
          ),
        ),
      );
      expect(find.byType(DsBadge), findsNWidgets(DsBadgeTone.values.length));
    });
  });

  group('DsGrid', () {
    Future<void> pumpGrid(WidgetTester tester, double width) async {
      tester.view.physicalSize = Size(width, 900);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(
        MaterialApp(
          theme: DsTheme.light(),
          home: const Scaffold(
            body: DsGrid(
              cells: [
                DsGridCell(span: 1, child: SizedBox(key: Key('a'), height: 10)),
                DsGridCell(span: 1, child: SizedBox(key: Key('b'), height: 10)),
                DsGridCell(
                  span: 99,
                  child: SizedBox(key: Key('c'), height: 10),
                ),
              ],
            ),
          ),
        ),
      );
    }

    testWidgets('uses the columns, gutter and margin of the breakpoint', (
      tester,
    ) async {
      await pumpGrid(tester, 360);
      final breakpoint = DsBreakpoint.forWidth(360, DsBreakpoints.all);
      final a = tester.getRect(find.byKey(const Key('a')));
      final b = tester.getRect(find.byKey(const Key('b')));
      expect(a.left, closeTo(breakpoint.margin, 0.01));
      expect(b.left - a.right, closeTo(breakpoint.gutter, 0.01));
      final column =
          (360 -
              breakpoint.margin * 2 -
              breakpoint.gutter * (breakpoint.columns - 1)) /
          breakpoint.columns;
      expect(a.width, closeTo(column, 0.01));
    });

    testWidgets('a span wider than the grid fills one row', (tester) async {
      await pumpGrid(tester, 360);
      final breakpoint = DsBreakpoint.forWidth(360, DsBreakpoints.all);
      final c = tester.getRect(find.byKey(const Key('c')));
      expect(c.width, closeTo(360 - breakpoint.margin * 2, 0.01));
      expect(
        c.top,
        greaterThan(tester.getRect(find.byKey(const Key('a'))).top),
      );
    });

    testWidgets('the content stops at the widest the breakpoint allows', (
      tester,
    ) async {
      final widest = DsBreakpoints.all.last;
      await pumpGrid(tester, widest.minWidth + 2000);
      final c = tester.getRect(find.byKey(const Key('c')));
      final limit = widest.maxWidth;
      if (limit != null) expect(c.width, lessThanOrEqualTo(limit + 0.01));
    });
  });
}
