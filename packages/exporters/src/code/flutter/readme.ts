import type { DesignSystem } from '@dsg/core';
import { readmeFor } from '../readme';
import type { ExportFile } from '../target';
import type { MaterialImport } from './project';

interface ReadmeOptions {
  packageName: string;
  material: MaterialImport;
  components: boolean;
}

const INSIDE = {
  components:
    'A Flutter package with the tokens (colors, type, spacing, corners, shadows, motion, breakpoints), a `ThemeData` for light and dark, theme extensions for everything Material has no slot for, and widgets (button, input, checkbox, card, badge, grid). It uses no state library.',
  tokens:
    'A Flutter package with the tokens (colors, type, spacing, corners, shadows, motion, breakpoints), a `ThemeData` for light and dark, and theme extensions for everything Material has no slot for. It uses no state library.',
};

const NOTES = [
  '`DsColors` holds the light colors and `DsColorsDark` the dark ones. In a UI that has both modes, read colors from the theme with `context.dsColors.primary`. `context.dsSpacing`, `context.dsRadius`, `context.dsShadows` and `context.dsComponents` read the other tokens the same way.',
  '`context.breakpoint` gives the breakpoint for the width of the screen, and `DsGrid` uses it for columns, gutter, margin and the widest the content gets. Some styles use smaller text on phones, which `DsResponsiveText` switches to.',
  '`flutter test` runs token and widget tests. There are no golden image tests, because their images depend on the machine and fonts they were made on.',
];

const importOf = (material: MaterialImport): string =>
  `import '${material === 'material_ui' ? 'package:material_ui/material_ui.dart' : 'package:flutter/material.dart'}';`;

export function flutterReadme(
  designSystem: DesignSystem,
  { packageName, material, components }: ReadmeOptions,
): ExportFile {
  return readmeFor(designSystem, {
    title: 'Flutter',
    about: [components ? INSIDE.components : INSIDE.tokens, ...NOTES].join('\n\n'),
    install: [
      material === 'material_ui'
        ? 'Use Flutter 3.47 or newer. The package depends on `material_ui`, where Material lives since `package:flutter/material.dart` was deprecated.'
        : 'Use Flutter 3.32 or newer. The package imports `package:flutter/material.dart`, which newer Flutter versions mark as deprecated. Export again with `material_ui` when your project can use it.',
      `Copy this folder into your project, then add \`${packageName}:\` with \`path: ../${packageName}\` to the dependencies in your \`pubspec.yaml\`.`,
      'Run `flutter pub get`.',
      'Add the fonts. `DsFonts` names the families, and no font package is needed: add the font files to your app and list the family under `flutter: fonts:` in your `pubspec.yaml` (see the Flutter docs on custom fonts), or load it with the `google_fonts` package: `GoogleFonts.getFont(DsFonts.body)`.',
      ...(components
        ? [
            'To see everything, run the app in `example/`: `cd example`, `flutter create . --platforms=web,ios,android`, `flutter run`.',
          ]
        : []),
    ],
    usage: {
      language: 'dart',
      code: [
        importOf(material),
        `import 'package:${packageName}/design_system.dart';`,
        '',
        'void main() {',
        '  runApp(',
        '    MaterialApp(',
        '      theme: DsTheme.light(),',
        '      darkTheme: DsTheme.dark(),',
        '      builder: (context, child) => DsResponsiveText(child: child!),',
        '      home: Scaffold(',
        '        body: Center(',
        '          child: Builder(',
        '            builder: (context) => Text(',
        "              'Hello',",
        '              style: DsTypography.headingLg.copyWith(',
        '                color: context.dsColors.primary,',
        '              ),',
        '            ),',
        '          ),',
        '        ),',
        '      ),',
        '    ),',
        '  );',
        '}',
      ].join('\n'),
    },
  });
}
