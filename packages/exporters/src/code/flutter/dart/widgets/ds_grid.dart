import 'package:material_ui/material_ui.dart';

import '../theme/theme_extensions.dart';

/// One item of a [DsGrid], spanning some of its columns.
@immutable
class DsGridCell {
  const DsGridCell({required this.span, required this.child});

  /// How many columns the item covers. It is capped at the number of columns
  /// the current breakpoint has.
  final int span;
  final Widget child;
}

/// A layout grid that follows the breakpoints of the design.
///
/// The columns, the gutter, the side margin and the widest the content gets
/// come from [DsThemeContext.breakpoint]. Items wrap onto a new row when the
/// columns of a row are used up.
class DsGrid extends StatelessWidget {
  const DsGrid({super.key, required this.cells});

  final List<DsGridCell> cells;

  @override
  Widget build(BuildContext context) {
    final breakpoint = context.breakpoint;
    final maxWidth = breakpoint.maxWidth;
    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: maxWidth == null
              ? double.infinity
              : maxWidth + breakpoint.margin * 2,
        ),
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: breakpoint.margin),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final columns = breakpoint.columns;
              final gutter = breakpoint.gutter;
              // A hair narrower than exact, so rounding never pushes an item
              // onto the next row.
              final column =
                  (constraints.maxWidth - gutter * (columns - 1)) / columns -
                  0.001;
              return Wrap(
                spacing: gutter,
                runSpacing: gutter,
                children: [
                  for (final cell in cells)
                    SizedBox(
                      width: _widthOf(cell.span, columns, column, gutter),
                      child: cell.child,
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  static double _widthOf(int span, int columns, double column, double gutter) {
    final covered = span.clamp(1, columns);
    return column * covered + gutter * (covered - 1);
  }
}
