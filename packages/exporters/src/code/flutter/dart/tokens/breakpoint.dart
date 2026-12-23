import 'package:flutter/foundation.dart';

/// The kind of screen a breakpoint is meant for.
enum DsDevice { mobile, tablet, desktop }

/// A range of screen widths with its own layout grid.
@immutable
class DsBreakpoint {
  const DsBreakpoint({
    required this.id,
    required this.label,
    required this.minWidth,
    required this.columns,
    required this.gutter,
    required this.margin,
    this.maxWidth,
    required this.device,
  });

  final String id;
  final String label;

  /// The smallest screen width, in logical pixels, that uses this breakpoint.
  final double minWidth;
  final int columns;
  final double gutter;

  /// Space between the screen edge and the content.
  final double margin;

  /// The widest the content gets. Null means it fills the screen.
  final double? maxWidth;
  final DsDevice device;

  /// Phones use the compact text sizes of the design.
  bool get isCompact => device == DsDevice.mobile;

  /// The last of [breakpoints] that starts at or below [width].
  ///
  /// [breakpoints] must be sorted by [minWidth].
  static DsBreakpoint forWidth(double width, List<DsBreakpoint> breakpoints) {
    return breakpoints.lastWhere(
      (breakpoint) => breakpoint.minWidth <= width,
      orElse: () => breakpoints.first,
    );
  }

  @override
  String toString() => 'DsBreakpoint($id, from $minWidth)';
}
