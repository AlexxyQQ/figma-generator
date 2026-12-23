import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../theme/theme_extensions.dart';

/// The smallest size of anything people tap, in logical pixels.
const double dsMinTouchTarget = 44;

/// Hover, focus, press and keyboard handling shared by the interactive widgets.
///
/// [builder] draws the control for the current [WidgetState]s. The touch
/// target is at least [dsMinTouchTarget] wide and high, even when the drawn
/// control is smaller. Space and Enter activate it.
class DsInteractive extends StatefulWidget {
  const DsInteractive({
    super.key,
    required this.builder,
    required this.onPressed,
    required this.focusRadius,
    this.label,
    this.checked,
    this.focusNode,
    this.autofocus = false,
  });

  final Widget Function(BuildContext context, Set<WidgetState> states) builder;

  /// Null disables the control.
  final VoidCallback? onPressed;

  /// Corner radius of the drawn control, so the focus ring follows it.
  final double focusRadius;

  /// Spoken by screen readers. Defaults to the text inside the control.
  final String? label;

  /// Set for a checkbox. Leave null for a button.
  final bool? checked;
  final FocusNode? focusNode;
  final bool autofocus;

  @override
  State<DsInteractive> createState() => _DsInteractiveState();
}

class _DsInteractiveState extends State<DsInteractive> {
  static const _ringGap = 3.0;

  static const _activate = <ShortcutActivator, Intent>{
    SingleActivator(LogicalKeyboardKey.enter): ActivateIntent(),
    SingleActivator(LogicalKeyboardKey.numpadEnter): ActivateIntent(),
    SingleActivator(LogicalKeyboardKey.space): ActivateIntent(),
  };

  bool _hovered = false;
  bool _focused = false;
  bool _pressed = false;

  bool get _enabled => widget.onPressed != null;

  Set<WidgetState> get _states => {
    if (!_enabled) WidgetState.disabled,
    if (_enabled && _hovered) WidgetState.hovered,
    if (_enabled && _focused) WidgetState.focused,
    if (_enabled && _pressed) WidgetState.pressed,
  };

  void _set(void Function() change) => setState(change);

  @override
  Widget build(BuildContext context) {
    final onPressed = widget.onPressed;
    final ring = context.dsColors.focusRing;
    final states = _states;
    return Semantics(
      button: widget.checked == null,
      checked: widget.checked,
      enabled: _enabled,
      label: widget.label,
      child: FocusableActionDetector(
        enabled: _enabled,
        focusNode: widget.focusNode,
        autofocus: widget.autofocus,
        mouseCursor: _enabled
            ? SystemMouseCursors.click
            : SystemMouseCursors.forbidden,
        shortcuts: _activate,
        actions: {
          ActivateIntent: CallbackAction<ActivateIntent>(
            onInvoke: (_) {
              onPressed?.call();
              return null;
            },
          ),
        },
        onShowHoverHighlight: (value) => _set(() => _hovered = value),
        onShowFocusHighlight: (value) => _set(() => _focused = value),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: onPressed,
          // A disabled control has no tap handlers, so it offers no tap action
          // to screen readers.
          onTapDown: _enabled ? (_) => _set(() => _pressed = true) : null,
          onTapUp: _enabled ? (_) => _set(() => _pressed = false) : null,
          onTapCancel: _enabled ? () => _set(() => _pressed = false) : null,
          child: ConstrainedBox(
            constraints: const BoxConstraints(
              minWidth: dsMinTouchTarget,
              minHeight: dsMinTouchTarget,
            ),
            child: Align(
              alignment: AlignmentDirectional.centerStart,
              widthFactor: 1,
              heightFactor: 1,
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  widget.builder(context, states),
                  if (states.contains(WidgetState.focused))
                    Positioned(
                      left: -_ringGap,
                      top: -_ringGap,
                      right: -_ringGap,
                      bottom: -_ringGap,
                      child: IgnorePointer(
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(
                              widget.focusRadius + _ringGap,
                            ),
                            border: Border.all(color: ring, width: 2),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
