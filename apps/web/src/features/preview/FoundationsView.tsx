import type { DesignSystem, ThemeMode } from '@dsg/core';
import { Palettes, SemanticColors } from './ColorSections';
import { LayoutSection } from './LayoutSection';
import { Scales } from './ScalesSection';
import { TypographySection } from './TypographySection';
import views from './views.module.css';

export function FoundationsView({
  designSystem,
  mode,
}: {
  designSystem: DesignSystem;
  mode: ThemeMode;
}) {
  return (
    <div className={views.view}>
      <Palettes designSystem={designSystem} />
      <SemanticColors designSystem={designSystem} mode={mode} />
      <TypographySection designSystem={designSystem} />
      <Scales designSystem={designSystem} />
      <LayoutSection designSystem={designSystem} />
    </div>
  );
}
