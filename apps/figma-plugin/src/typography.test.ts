import type { DesignSystem } from '@dsg/core';
import { describe, expect, it } from 'vitest';
import {
  byKey,
  keyOf,
  makeDesignSystem,
  resolvedValue,
  runPlugin,
  setup,
  snapshotCounts,
  variableByKey,
} from './testing/scenario';

const generated = makeDesignSystem();

/** The generated style may or may not have phone sizes, so every test starts with none. */
const base: DesignSystem = {
  ...generated,
  typography: {
    ...generated.typography,
    styles: generated.typography.styles.map(({ compact: _compact, ...style }) => style),
  },
};

function withStyles(update: (styles: DesignSystem['typography']['styles']) => unknown[]) {
  return {
    ...base,
    typography: { ...base.typography, styles: update(base.typography.styles) },
  } as DesignSystem;
}

/** Heading large gets a smaller size on phones. */
const withCompact = withStyles((styles) =>
  styles.map((style) =>
    style.id === 'headingLg'
      ? { ...style, compact: { fontSize: 26, lineHeight: 32, letterSpacing: -0.4 } }
      : style,
  ),
);

const textStyle = (fake: ReturnType<typeof setup>, role: string) =>
  byKey(fake.styles, `text-style:${role}`);

describe('text style names', () => {
  it('uses the style’s own group and label, without repeating the group', async () => {
    const fake = setup();
    await runPlugin(base);
    expect(textStyle(fake, 'headingLg').name).toBe('Heading/Large');
    expect(textStyle(fake, 'bodySm').name).toBe('Body/Small');
    expect(textStyle(fake, 'display').name).toBe('Display');
    expect(textStyle(fake, 'caption').name).toBe('Caption');
  });

  it('follows a changed name, but not one the user typed', async () => {
    const fake = setup();
    await runPlugin(base);
    textStyle(fake, 'display').name = 'My hero';
    const renamed = withStyles((styles) =>
      styles.map((style) => ({ ...style, label: `${style.label} v2`, group: style.group })),
    );
    await runPlugin(renamed);
    expect(textStyle(fake, 'display').name).toBe('My hero');
    expect(textStyle(fake, 'bodyMd').name).toBe('Body/Medium v2');
  });
});

describe('typography variables', () => {
  it('has Regular and Compact modes when a style has a phone size', async () => {
    const fake = setup();
    await runPlugin(withCompact);
    const collection = byKey(fake.collections, 'typography');
    expect(collection.modes.map((mode) => mode.name)).toEqual(['Regular', 'Compact']);
    const size = variableByKey(fake, 'type:headingLg/size');
    expect([resolvedValue(fake, size, 'Regular'), resolvedValue(fake, size, 'Compact')]).toEqual([
      32, 26,
    ]);
    const lineHeight = variableByKey(fake, 'type:headingLg/line-height');
    expect(resolvedValue(fake, lineHeight, 'Compact')).toBe(32);
  });

  it('repeats the regular value in Compact for a style with no phone size', async () => {
    const fake = setup();
    await runPlugin(withCompact);
    const size = variableByKey(fake, 'type:bodyMd/size');
    expect(resolvedValue(fake, size, 'Compact')).toBe(resolvedValue(fake, size, 'Regular'));
  });

  it('has a single mode, named Regular, when no style has a phone size', async () => {
    const fake = setup();
    await runPlugin(base);
    expect(byKey(fake.collections, 'typography').modes.map((mode) => mode.name)).toEqual([
      'Regular',
    ]);
  });

  it('falls back to Regular values and says so when the plan has one mode', async () => {
    const fake = setup({ modeLimit: 1 });
    const report = await runPlugin(withCompact);
    const collection = byKey(fake.collections, 'typography');
    expect(collection.modes.map((mode) => mode.name)).toEqual(['Regular']);
    expect(resolvedValue(fake, variableByKey(fake, 'type:headingLg/size'))).toBe(32);
    expect(report.notes.join(' ')).toContain('smaller sizes for phones are not included');
  });

  it('adds the Compact mode to a file that already has the collection', async () => {
    const fake = setup();
    await runPlugin(base);
    const collection = byKey(fake.collections, 'typography');
    await runPlugin(withCompact);
    expect(byKey(fake.collections, 'typography')).toBe(collection);
    expect(collection.modes).toHaveLength(2);
    await runPlugin(withCompact);
    expect(collection.modes).toHaveLength(2);
  });

  it('holds the font that was really used, and the weight of the style that was used', async () => {
    const fake = setup();
    const missingFont = withStyles((styles) =>
      styles.map((style) =>
        style.id === 'display'
          ? { ...style, value: { ...style.value, fontFamily: 'Unknown Sans', fontWeight: 800 } }
          : style,
      ),
    );
    const report = await runPlugin(missingFont);
    const family = variableByKey(fake, 'type:display/font-family');
    expect(resolvedValue(fake, family)).toBe('Inter');
    expect(resolvedValue(fake, variableByKey(fake, 'type:display/weight'))).toBe(700);
    expect(textStyle(fake, 'display').fontName.family).toBe('Inter');
    expect(report.warnings.join(' ')).toContain('Unknown Sans');
  });

  it('uses scopes that fit each field', async () => {
    const fake = setup();
    await runPlugin();
    expect(variableByKey(fake, 'type:bodyMd/font-family').scopes).toEqual(['FONT_FAMILY']);
    expect(variableByKey(fake, 'type:bodyMd/size').scopes).toEqual(['FONT_SIZE']);
  });

  it('gives styles with the same label different variable names', async () => {
    const fake = setup();
    await runPlugin(
      withStyles((styles) => styles.map((style) => ({ ...style, label: 'Same', group: 'G' }))),
    );
    const names = fake.variableList
      .filter((variable) => keyOf(variable).startsWith('type:'))
      .map((variable) => variable.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('text styles and variables together', () => {
  it('binds five fields of every style', async () => {
    const fake = setup();
    await runPlugin();
    const style = textStyle(fake, 'headingLg');
    const idOf = (field: string) => style.boundVariables[field]?.id;
    expect(idOf('fontSize')).toBe(variableByKey(fake, 'type:headingLg/size').id);
    expect(idOf('fontFamily')).toBe(variableByKey(fake, 'type:headingLg/font-family').id);
    expect(idOf('fontWeight')).toBe(variableByKey(fake, 'type:headingLg/weight').id);
  });

  it('keeps plain values and says so when Figma refuses a binding', async () => {
    const fake = setup();
    const create = fake.createTextStyle;
    fake.createTextStyle = () => {
      const style = create();
      style.setBoundVariable = () => {
        throw new Error('Not allowed');
      };
      return style;
    };
    const report = await runPlugin();
    expect(textStyle(fake, 'headingLg').fontSize).toBe(32);
    expect(report.notes.join(' ')).toContain('Figma did not accept variables on some text style');
  });
});

describe('roles and styles', () => {
  const shared = withStyles((styles) =>
    styles.filter((style) => style.id !== 'label'),
  ) as DesignSystem;
  const roles = { ...shared.typography.roles, label: 'caption' };
  const sharedRoles = { ...shared, typography: { ...shared.typography, roles } };

  it('lets several roles use one style, keyed by the first role in name order', async () => {
    const fake = setup();
    await runPlugin(sharedRoles);
    const captionStyles = fake.styles.filter(
      (style) => style.type === 'TEXT' && style.name === 'Caption',
    );
    expect(captionStyles).toHaveLength(1);
    expect(keyOf(captionStyles[0] as never)).toBe('text-style:caption');
    expect(fake.styles.filter((style) => style.type === 'TEXT')).toHaveLength(8);
  });

  it('keys a style that no role uses by its id', async () => {
    const fake = setup();
    const extra = withStyles((styles) => [
      ...styles,
      { id: 'overline', label: 'Overline', group: 'Label', value: styles[0]?.value },
    ]);
    await runPlugin(extra);
    expect(byKey(fake.styles, 'text-style:style/overline').name).toBe('Label/Overline');
    const counts = snapshotCounts(fake);
    await runPlugin(extra);
    expect(snapshotCounts(fake)).toEqual(counts);
  });

  it('fills the foundations typography section from the style’s own scale', async () => {
    const fake = setup();
    await runPlugin(withCompact);
    const details = fake
      .allNodes()
      .filter((node) => keyOf(node).endsWith('/style/headingLg/detail'));
    expect(details[0]?.characters).toContain('phone 26/32px');
  });
});
