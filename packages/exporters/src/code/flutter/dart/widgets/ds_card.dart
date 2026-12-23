import 'package:material_ui/material_ui.dart';

import '../theme/theme_extensions.dart';

/// A raised surface that groups related content.
class DsCard extends StatelessWidget {
  const DsCard({super.key, this.title, required this.child});

  /// A heading above [child].
  final String? title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final theme = context.dsComponents;
    final colors = context.dsColors;
    final title = this.title;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: colors.surfaceRaised,
        borderRadius: BorderRadius.circular(theme.cardRadius),
        border: theme.cardBorder
            ? Border.all(color: colors.border, width: theme.borderWidth)
            : null,
        boxShadow: theme.cardShadow,
      ),
      child: Padding(
        padding: EdgeInsets.all(theme.cardPadding),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (title != null) ...[
              Semantics(
                header: true,
                child: Text(
                  title,
                  style: theme.cardTitleText.copyWith(color: colors.text),
                ),
              ),
              SizedBox(height: context.dsSpacing.spaceSm),
            ],
            DefaultTextStyle.merge(
              style: theme.cardBodyText.copyWith(color: colors.text),
              child: child,
            ),
          ],
        ),
      ),
    );
  }
}
