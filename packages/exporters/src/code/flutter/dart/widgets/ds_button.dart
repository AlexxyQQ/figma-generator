import 'package:material_ui/material_ui.dart';

import '../theme/component_theme.dart';
import '../theme/theme_extensions.dart';
import 'ds_interactive.dart';

/// A button that follows the looks of the design.
///
/// A null [onPressed] disables it.
class DsButton extends StatelessWidget {
  const DsButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = DsButtonVariant.primary,
    this.leading,
    this.expand = false,
    this.focusNode,
    this.autofocus = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final DsButtonVariant variant;

  /// An icon or other widget before the label.
  final Widget? leading;

  /// Fills the available width instead of fitting the label.
  final bool expand;
  final FocusNode? focusNode;
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.dsComponents;
    final colors = context.dsColors;
    final gap = context.dsSpacing.spaceSm;
    return DsInteractive(
      onPressed: onPressed,
      focusRadius: theme.buttonRadius,
      focusNode: focusNode,
      autofocus: autofocus,
      builder: (context, states) {
        final look = theme.buttonLooks[variant]!.resolve(states);
        final textColor = look.textIn(colors);
        return DecoratedBox(
          decoration: BoxDecoration(
            color: look.fillIn(colors),
            borderRadius: BorderRadius.circular(theme.buttonRadius),
            border: Border.all(
              color: look.borderIn(colors) ?? const Color(0x00000000),
              width: theme.borderWidth,
            ),
          ),
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: theme.buttonHeight),
            child: Padding(
              padding: EdgeInsets.symmetric(horizontal: theme.controlPaddingX),
              child: IconTheme.merge(
                data: IconThemeData(color: textColor, size: 18),
                child: Row(
                  mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (leading != null) ...[leading!, SizedBox(width: gap)],
                    Flexible(
                      child: Text(
                        label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.buttonText.copyWith(color: textColor),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}
