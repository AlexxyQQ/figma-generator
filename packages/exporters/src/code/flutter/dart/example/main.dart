import 'package:design_system/design_system.dart';
import 'package:material_ui/material_ui.dart';

void main() => runApp(const ExampleApp());

class ExampleApp extends StatefulWidget {
  const ExampleApp({super.key});

  @override
  State<ExampleApp> createState() => _ExampleAppState();
}

class _ExampleAppState extends State<ExampleApp> {
  ThemeMode _mode = ThemeMode.light;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Design system',
      debugShowCheckedModeBanner: false,
      theme: DsTheme.light(),
      darkTheme: DsTheme.dark(),
      themeMode: _mode,
      builder: (context, child) => DsResponsiveText(child: child!),
      home: ExamplePage(
        dark: _mode == ThemeMode.dark,
        onDarkChanged: (dark) {
          setState(() => _mode = dark ? ThemeMode.dark : ThemeMode.light);
        },
      ),
    );
  }
}

class ExamplePage extends StatelessWidget {
  const ExamplePage({
    super.key,
    required this.dark,
    required this.onDarkChanged,
  });

  final bool dark;
  final ValueChanged<bool> onDarkChanged;

  @override
  Widget build(BuildContext context) {
    final spacing = context.dsSpacing;
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(vertical: spacing.spaceXl),
          child: DsGrid(
            cells: [
              DsGridCell(
                span: 12,
                child: _Header(dark: dark, onDarkChanged: onDarkChanged),
              ),
              const DsGridCell(span: 6, child: _WorkspaceCard()),
              const DsGridCell(span: 6, child: _MembersCard()),
              const DsGridCell(span: 12, child: _ColorsSection()),
              const DsGridCell(span: 12, child: _TypeSection()),
              const DsGridCell(span: 6, child: _SpacingSection()),
              const DsGridCell(span: 6, child: _ShapeSection()),
            ],
          ),
        ),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.dark, required this.onDarkChanged});

  final bool dark;
  final ValueChanged<bool> onDarkChanged;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final colors = context.dsColors;
    final breakpoint = context.breakpoint;
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Team settings', style: textTheme.headlineLarge),
              Text(
                'Breakpoint: ${breakpoint.label}, '
                '${breakpoint.columns} columns',
                style: textTheme.bodyMedium?.copyWith(color: colors.textMuted),
              ),
            ],
          ),
        ),
        DsCheckbox(label: 'Dark', value: dark, onChanged: onDarkChanged),
      ],
    );
  }
}

class _WorkspaceCard extends StatefulWidget {
  const _WorkspaceCard();

  @override
  State<_WorkspaceCard> createState() => _WorkspaceCardState();
}

class _WorkspaceCardState extends State<_WorkspaceCard> {
  final _name = TextEditingController(text: 'Northwind');
  final _email = TextEditingController();
  bool _summary = true;

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final gap = SizedBox(height: context.dsSpacing.spaceLg);
    return DsCard(
      title: 'Workspace',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DsInput(label: 'Name', controller: _name),
          gap,
          DsInput(
            label: 'Billing email',
            controller: _email,
            hint: 'Receipts are sent here',
            placeholder: 'Type here',
            keyboardType: TextInputType.emailAddress,
          ),
          gap,
          DsCheckbox(
            label: 'Send a weekly summary',
            value: _summary,
            onChanged: (value) => setState(() => _summary = value),
          ),
          gap,
          Wrap(
            spacing: context.dsSpacing.spaceSm,
            runSpacing: context.dsSpacing.spaceSm,
            children: [
              DsButton(label: 'Save changes', onPressed: () {}),
              DsButton(
                label: 'Cancel',
                variant: DsButtonVariant.ghost,
                onPressed: () {},
              ),
              const DsButton(
                label: 'Disabled',
                variant: DsButtonVariant.secondary,
                onPressed: null,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MembersCard extends StatelessWidget {
  const _MembersCard();

  static const _members = [
    ('Maya Okafor', 'maya@northwind.example', 'Owner', DsBadgeTone.brand),
    ('Jun Park', 'jun@northwind.example', 'Admin', DsBadgeTone.info),
    ('Lena Fischer', 'lena@northwind.example', 'Invited', DsBadgeTone.warning),
  ];

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final colors = context.dsColors;
    final gap = SizedBox(height: context.dsSpacing.spaceMd);
    return DsCard(
      title: 'Members',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final (name, email, role, tone) in _members) ...[
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(name, style: textTheme.labelLarge),
                      Text(
                        email,
                        style: textTheme.labelSmall?.copyWith(
                          color: colors.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
                DsBadge(label: role, tone: tone),
              ],
            ),
            gap,
          ],
          Wrap(
            spacing: context.dsSpacing.spaceSm,
            runSpacing: context.dsSpacing.spaceSm,
            children: [
              DsButton(
                label: 'Invite member',
                variant: DsButtonVariant.outline,
                onPressed: () {},
              ),
              DsButton(
                label: 'Remove all',
                variant: DsButtonVariant.danger,
                onPressed: () {},
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return DsCard(
      title: title,
      child: Align(alignment: Alignment.centerLeft, child: child),
    );
  }
}

class _ColorsSection extends StatelessWidget {
  const _ColorsSection();

  @override
  Widget build(BuildContext context) {
    final colors = context.dsColors;
    final textTheme = Theme.of(context).textTheme;
    final swatches = {
      'background': colors.background,
      'surface': colors.surface,
      'primary': colors.primary,
      'secondary': colors.secondary,
      'danger': colors.danger,
      'warning': colors.warning,
      'success': colors.success,
      'info': colors.info,
      'text': colors.text,
      'border': colors.borderStrong,
    };
    return _Section(
      title: 'Colors',
      child: Wrap(
        spacing: context.dsSpacing.spaceMd,
        runSpacing: context.dsSpacing.spaceMd,
        children: [
          for (final MapEntry(:key, :value) in swatches.entries)
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DecoratedBox(
                  decoration: BoxDecoration(
                    color: value,
                    borderRadius: BorderRadius.circular(
                      context.dsRadius.radiusMd,
                    ),
                    border: Border.all(color: colors.border),
                  ),
                  child: const SizedBox.square(dimension: 48),
                ),
                Text(key, style: textTheme.labelSmall),
              ],
            ),
        ],
      ),
    );
  }
}

class _TypeSection extends StatelessWidget {
  const _TypeSection();

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final samples = {
      'Display': textTheme.displayMedium,
      'Heading large': textTheme.headlineLarge,
      'Heading medium': textTheme.headlineSmall,
      'Heading small': textTheme.titleLarge,
      'Body large': textTheme.bodyLarge,
      'Body medium': textTheme.bodyMedium,
      'Body small': textTheme.bodySmall,
      'Label': textTheme.labelLarge,
      'Caption': textTheme.labelSmall,
    };
    return _Section(
      title: 'Type',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final MapEntry(:key, :value) in samples.entries)
            Text(key, style: value),
        ],
      ),
    );
  }
}

class _SpacingSection extends StatelessWidget {
  const _SpacingSection();

  @override
  Widget build(BuildContext context) {
    final spacing = context.dsSpacing;
    final colors = context.dsColors;
    final steps = {
      '2xs': spacing.space2xs,
      'xs': spacing.spaceXs,
      'sm': spacing.spaceSm,
      'md': spacing.spaceMd,
      'lg': spacing.spaceLg,
      'xl': spacing.spaceXl,
      '2xl': spacing.space2xl,
      '3xl': spacing.space3xl,
    };
    return _Section(
      title: 'Spacing',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final MapEntry(:key, :value) in steps.entries)
            Padding(
              padding: EdgeInsets.only(bottom: spacing.spaceXs),
              child: Row(
                children: [
                  SizedBox(
                    width: 40,
                    child: Text(
                      key,
                      style: Theme.of(context).textTheme.labelSmall,
                    ),
                  ),
                  ColoredBox(
                    color: colors.primary,
                    child: SizedBox(width: value, height: spacing.spaceSm),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _ShapeSection extends StatelessWidget {
  const _ShapeSection();

  @override
  Widget build(BuildContext context) {
    final radius = context.dsRadius;
    final shadows = context.dsShadows;
    final colors = context.dsColors;
    final textTheme = Theme.of(context).textTheme;
    final tiles = {
      'none': (radius.radiusNone, shadows.shadowNone),
      'sm': (radius.radiusSm, shadows.shadowSm),
      'md': (radius.radiusMd, shadows.shadowMd),
      'lg': (radius.radiusLg, shadows.shadowLg),
    };
    return _Section(
      title: 'Corners and shadows',
      child: Wrap(
        spacing: context.dsSpacing.spaceLg,
        runSpacing: context.dsSpacing.spaceLg,
        children: [
          for (final MapEntry(:key, value: (corner, shadow)) in tiles.entries)
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DecoratedBox(
                  decoration: BoxDecoration(
                    color: colors.surfaceRaised,
                    borderRadius: BorderRadius.circular(corner),
                    border: Border.all(color: colors.border),
                    boxShadow: shadow,
                  ),
                  child: const SizedBox.square(dimension: 64),
                ),
                SizedBox(height: context.dsSpacing.spaceSm),
                Text(key, style: textTheme.labelSmall),
              ],
            ),
        ],
      ),
    );
  }
}
