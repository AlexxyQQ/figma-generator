import 'package:material_ui/material_ui.dart';

import '../theme/component_theme.dart';
import '../theme/theme_extensions.dart';

/// A text field with a label, a hint and an error message.
///
/// The look of the field (outlined, filled or underlined) comes from the
/// design. A non-null [errorText] shows the error look and replaces [hint].
class DsInput extends StatefulWidget {
  const DsInput({
    super.key,
    required this.label,
    this.controller,
    this.focusNode,
    this.hint,
    this.placeholder,
    this.errorText,
    this.enabled = true,
    this.obscureText = false,
    this.keyboardType,
    this.onChanged,
    this.autofocus = false,
  });

  final String label;
  final TextEditingController? controller;
  final FocusNode? focusNode;

  /// Help shown under the field.
  final String? hint;

  /// Faded text inside an empty field.
  final String? placeholder;
  final String? errorText;
  final bool enabled;
  final bool obscureText;
  final TextInputType? keyboardType;
  final ValueChanged<String>? onChanged;
  final bool autofocus;

  @override
  State<DsInput> createState() => _DsInputState();
}

class _DsInputState extends State<DsInput> {
  FocusNode? _ownedNode;
  bool _focused = false;

  FocusNode get _node => widget.focusNode ?? (_ownedNode ??= FocusNode());

  @override
  void initState() {
    super.initState();
    _node.addListener(_onFocusChange);
  }

  @override
  void didUpdateWidget(DsInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.focusNode != widget.focusNode) {
      (oldWidget.focusNode ?? _ownedNode)?.removeListener(_onFocusChange);
      _node.addListener(_onFocusChange);
    }
  }

  @override
  void dispose() {
    _node.removeListener(_onFocusChange);
    _ownedNode?.dispose();
    super.dispose();
  }

  void _onFocusChange() {
    if (_focused != _node.hasFocus) setState(() => _focused = _node.hasFocus);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.dsComponents;
    final colors = context.dsColors;
    final textTheme = Theme.of(context).textTheme;
    final error = widget.errorText;
    final look = theme.inputLooks.resolve({
      if (!widget.enabled) WidgetState.disabled,
      if (error != null) WidgetState.error,
      if (_focused) WidgetState.focused,
    });
    final note = error ?? widget.hint;
    final textColor = look.textIn(colors);
    return Semantics(
      label: widget.label,
      hint: note,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          ExcludeSemantics(
            child: Text(
              widget.label,
              style: textTheme.labelLarge?.copyWith(color: colors.text),
            ),
          ),
          SizedBox(height: context.dsSpacing.spaceXs),
          _Frame(
            theme: theme,
            fill: look.fillIn(colors),
            border: look.borderIn(colors) ?? colors.border,
            ring: _focused ? colors.focusRing : null,
            child: TextField(
              controller: widget.controller,
              focusNode: _node,
              enabled: widget.enabled,
              obscureText: widget.obscureText,
              keyboardType: widget.keyboardType,
              onChanged: widget.onChanged,
              autofocus: widget.autofocus,
              cursorColor: colors.primary,
              style: theme.inputText.copyWith(color: textColor),
              // The frame draws the box, so the field adds no border, fill or
              // padding, including the ones the theme would add.
              decoration: InputDecoration(
                isCollapsed: true,
                filled: false,
                contentPadding: EdgeInsets.zero,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                errorBorder: InputBorder.none,
                focusedErrorBorder: InputBorder.none,
                disabledBorder: InputBorder.none,
                hintText: widget.placeholder,
                hintStyle: theme.inputText.copyWith(color: colors.textMuted),
              ),
            ),
          ),
          if (note != null) ...[
            SizedBox(height: context.dsSpacing.spaceXs),
            // The field already reads the note as its hint. An error is also a
            // live region, so it is announced as soon as it appears.
            Semantics(
              container: error != null,
              liveRegion: error != null,
              label: error,
              child: ExcludeSemantics(
                child: Text(
                  note,
                  style: textTheme.bodySmall?.copyWith(
                    color: error == null ? colors.textMuted : colors.dangerText,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// The box around the text: a full border, or a fill with a line at the bottom.
class _Frame extends StatelessWidget {
  const _Frame({
    required this.theme,
    required this.fill,
    required this.border,
    required this.ring,
    required this.child,
  });

  final DsComponentTheme theme;
  final Color? fill;
  final Color border;
  final Color? ring;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final outlined = theme.inputStyle == DsInputStyle.outlined;
    final radius = Radius.circular(theme.inputRadius);
    final content = ConstrainedBox(
      constraints: BoxConstraints(minHeight: theme.inputHeight),
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: theme.controlPaddingX),
        child: Align(alignment: Alignment.centerLeft, child: child),
      ),
    );
    final box = outlined
        ? DecoratedBox(
            decoration: BoxDecoration(
              color: fill,
              borderRadius: BorderRadius.all(radius),
              border: Border.all(color: border, width: theme.borderWidth),
            ),
            child: content,
          )
        : _UnderlinedBox(
            fill: fill,
            line: border,
            lineWidth: theme.borderWidth,
            radius: BorderRadius.vertical(top: radius),
            child: content,
          );
    final ring = this.ring;
    // The box stays the first child, so the text field keeps its state when
    // the ring appears.
    return Stack(
      clipBehavior: Clip.none,
      children: [
        box,
        if (ring != null)
          Positioned(
            left: -3,
            top: -3,
            right: -3,
            bottom: -3,
            child: IgnorePointer(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.all(
                    Radius.circular(theme.inputRadius + 3),
                  ),
                  border: Border.all(color: ring, width: 2),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _UnderlinedBox extends StatelessWidget {
  const _UnderlinedBox({
    required this.fill,
    required this.line,
    required this.lineWidth,
    required this.radius,
    required this.child,
  });

  final Color? fill;
  final Color line;
  final double lineWidth;
  final BorderRadius radius;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Positioned.fill(
          child: DecoratedBox(
            decoration: BoxDecoration(color: fill, borderRadius: radius),
          ),
        ),
        child,
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          height: lineWidth,
          child: ColoredBox(color: line),
        ),
      ],
    );
  }
}
