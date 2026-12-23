import 'package:material_ui/material_ui.dart';

import '../theme/theme_extensions.dart';
import 'ds_interactive.dart';

/// A checkbox with a label. A null [onChanged] disables it.
class DsCheckbox extends StatelessWidget {
  const DsCheckbox({
    super.key,
    required this.label,
    required this.value,
    required this.onChanged,
    this.focusNode,
    this.autofocus = false,
  });

  static const double _boxSize = 20;

  final String label;
  final bool value;
  final ValueChanged<bool>? onChanged;
  final FocusNode? focusNode;
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.dsComponents;
    final colors = context.dsColors;
    final onChanged = this.onChanged;
    return DsInteractive(
      label: label,
      checked: value,
      onPressed: onChanged == null ? null : () => onChanged(!value),
      focusRadius: theme.checkboxRadius,
      focusNode: focusNode,
      autofocus: autofocus,
      builder: (context, states) {
        final look = (value ? theme.checkboxOn : theme.checkboxOff).resolve(
          states,
        );
        final enabled = !states.contains(WidgetState.disabled);
        return Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            DecoratedBox(
              decoration: BoxDecoration(
                color: look.fillIn(colors),
                borderRadius: BorderRadius.circular(theme.checkboxRadius),
                border: Border.all(
                  color: look.borderIn(colors) ?? const Color(0x00000000),
                  width: theme.borderWidth,
                ),
              ),
              child: SizedBox.square(
                dimension: _boxSize,
                child: value
                    ? CustomPaint(painter: _CheckPainter(look.textIn(colors)))
                    : null,
              ),
            ),
            SizedBox(width: context.dsSpacing.spaceSm),
            Flexible(
              child: ExcludeSemantics(
                child: Text(
                  label,
                  style: theme.checkboxText.copyWith(
                    color: enabled ? colors.text : colors.textMuted,
                  ),
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _CheckPainter extends CustomPainter {
  const _CheckPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final path = Path()
      ..moveTo(size.width * 0.27, size.height * 0.52)
      ..lineTo(size.width * 0.43, size.height * 0.68)
      ..lineTo(size.width * 0.74, size.height * 0.34);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(_CheckPainter oldDelegate) => oldDelegate.color != color;
}
