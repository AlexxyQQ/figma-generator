import 'package:material_ui/material_ui.dart';

import '../theme/component_theme.dart';
import '../theme/theme_extensions.dart';

/// A short label that marks a status or a count.
class DsBadge extends StatelessWidget {
  const DsBadge({
    super.key,
    required this.label,
    this.tone = DsBadgeTone.neutral,
  });

  final String label;
  final DsBadgeTone tone;

  @override
  Widget build(BuildContext context) {
    final theme = context.dsComponents;
    final colors = context.dsColors;
    final spacing = context.dsSpacing;
    final look = theme.badgeLooks[tone]!;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: look.fillIn(colors),
        borderRadius: BorderRadius.circular(theme.badgeRadius),
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: spacing.spaceSm,
          vertical: spacing.space2xs,
        ),
        child: Text(
          label,
          style: theme.badgeText.copyWith(color: look.textIn(colors)),
        ),
      ),
    );
  }
}
