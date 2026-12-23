import exampleMain from './dart/example/main.dart?raw';
import tokensTest from './dart/test/tokens_test.dart?raw';
import widgetsTest from './dart/test/widgets_test.dart?raw';
import appTheme from './dart/theme/app_theme.dart?raw';
import componentTheme from './dart/theme/component_theme.dart?raw';
import themeExtensions from './dart/theme/theme_extensions.dart?raw';
import breakpoint from './dart/tokens/breakpoint.dart?raw';
import badge from './dart/widgets/ds_badge.dart?raw';
import button from './dart/widgets/ds_button.dart?raw';
import card from './dart/widgets/ds_card.dart?raw';
import checkbox from './dart/widgets/ds_checkbox.dart?raw';
import grid from './dart/widgets/ds_grid.dart?raw';
import input from './dart/widgets/ds_input.dart?raw';
import interactive from './dart/widgets/ds_interactive.dart?raw';

/**
 * Dart files that are the same for every design. They are real `.dart` files next to this one, so
 * an editor can read and analyze them.
 */
export interface StaticFile {
  path: string;
  source: string;
}

export const THEME_FILES: readonly StaticFile[] = [
  { path: 'lib/src/theme/app_theme.dart', source: appTheme },
  { path: 'lib/src/theme/component_theme.dart', source: componentTheme },
  { path: 'lib/src/theme/theme_extensions.dart', source: themeExtensions },
  { path: 'lib/src/tokens/breakpoint.dart', source: breakpoint },
];

export const WIDGET_FILES: readonly StaticFile[] = [
  { path: 'lib/src/widgets/ds_badge.dart', source: badge },
  { path: 'lib/src/widgets/ds_button.dart', source: button },
  { path: 'lib/src/widgets/ds_card.dart', source: card },
  { path: 'lib/src/widgets/ds_checkbox.dart', source: checkbox },
  { path: 'lib/src/widgets/ds_grid.dart', source: grid },
  { path: 'lib/src/widgets/ds_input.dart', source: input },
  { path: 'lib/src/widgets/ds_interactive.dart', source: interactive },
];

export const EXAMPLE_FILES: readonly StaticFile[] = [
  { path: 'example/lib/main.dart', source: exampleMain },
];

export const TOKEN_TEST_FILES: readonly StaticFile[] = [
  { path: 'test/tokens_test.dart', source: tokensTest },
];

export const WIDGET_TEST_FILES: readonly StaticFile[] = [
  { path: 'test/widgets_test.dart', source: widgetsTest },
];
