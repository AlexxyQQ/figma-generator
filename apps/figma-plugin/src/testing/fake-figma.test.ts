import { describe, expect, it } from 'vitest';
import { installFakeFigma } from './fake-figma';

/** These pin the rules the simulated Figma enforces, so a test failing there means a real mistake. */
describe('the simulated Figma', () => {
  async function withFonts() {
    const fake = installFakeFigma();
    await fake.loadFontAsync({ family: 'Inter', style: 'Regular' });
    const collection = fake.variables.createVariableCollection('Test');
    return { fake, collection };
  }

  it('refuses variable scopes that do not fit the type', async () => {
    const { fake, collection } = await withFonts();
    const size = fake.variables.createVariable('size', collection, 'FLOAT');
    const family = fake.variables.createVariable('family', collection, 'STRING');
    expect(() => {
      size.scopes = ['FONT_FAMILY'];
    }).toThrow('does not fit');
    expect(() => {
      family.scopes = ['FONT_SIZE'];
    }).toThrow('does not fit');
    expect(() => {
      size.scopes = ['ALL_SCOPES', 'GAP'];
    }).toThrow('cannot be combined');
    size.scopes = ['FONT_SIZE', 'GAP'];
  });

  it('wants text for a STRING variable', async () => {
    const { fake, collection } = await withFonts();
    const family = fake.variables.createVariable('family', collection, 'STRING');
    expect(() => family.setValueForMode(collection.defaultModeId, 12)).toThrow('needs text');
  });

  it('binds only text styles, with a variable of the right type, and copies the value', async () => {
    const { fake, collection } = await withFonts();
    const text = fake.createTextStyle();
    const size = fake.variables.createVariable('size', collection, 'FLOAT');
    const family = fake.variables.createVariable('family', collection, 'STRING');
    size.setValueForMode(collection.defaultModeId, 21);
    family.setValueForMode(collection.defaultModeId, 'Inter');

    text.setBoundVariable('fontSize', size);
    expect(text.fontSize).toBe(21);
    expect(() => text.setBoundVariable('fontSize', family)).toThrow('needs a FLOAT');
    expect(() => text.setBoundVariable('fontFamily', size)).toThrow('needs a STRING');
    expect(() => text.setBoundVariable('color', size)).toThrow('cannot be bound');
    expect(() => fake.createEffectStyle().setBoundVariable('fontSize', size)).toThrow('Only text');
  });

  it('needs the font loaded to bind a font field', async () => {
    const fake = installFakeFigma();
    const collection = fake.variables.createVariableCollection('Test');
    const size = fake.variables.createVariable('size', collection, 'FLOAT');
    size.setValueForMode(collection.defaultModeId, 12);
    const text = fake.createTextStyle();
    expect(() => text.setBoundVariable('fontSize', size)).toThrow('unloaded font');
  });

  it('checks layout grids', () => {
    const fake = installFakeFigma();
    const style = fake.createGridStyle();
    const columns = {
      pattern: 'COLUMNS',
      alignment: 'STRETCH',
      count: 4,
      gutterSize: 8,
      offset: 8,
    };
    style.layoutGrids = [columns];
    expect(() => {
      style.layoutGrids = [{ ...columns, count: 0 }];
    }).toThrow('whole number');
    expect(() => {
      style.layoutGrids = [{ ...columns, alignment: 'CENTER' }];
    }).toThrow('sectionSize');
    expect(() => {
      style.layoutGrids = [{ ...columns, alignment: 'LEFT' }];
    }).toThrow('alignment');
    expect(() => {
      fake.createEffectStyle().layoutGrids = [columns];
    }).toThrow('Only grid');
  });

  it('checks shadows', () => {
    const fake = installFakeFigma();
    const style = fake.createEffectStyle();
    const shadow = {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.2 },
      offset: { x: 0, y: 1 },
      radius: 2,
      spread: 0,
    };
    style.effects = [shadow];
    expect(() => {
      style.effects = [{ ...shadow, color: { r: 0, g: 0, b: 0 } }];
    }).toThrow('r, g, b and a');
    expect(() => {
      style.effects = [{ ...shadow, color: { r: 255, g: 0, b: 0, a: 1 } }];
    }).toThrow('between 0 and 1');
    expect(() => {
      style.effects = [{ ...shadow, radius: -1 }];
    }).toThrow('negative');
    expect(() => {
      style.effects = [{ ...shadow, type: 'SHADOW' }];
    }).toThrow('Invalid effect');
  });

  it('applies grid styles only to frames and only when they exist', async () => {
    const fake = installFakeFigma();
    const frame = fake.createFrame();
    const style = fake.createGridStyle();
    await frame.setGridStyleIdAsync(style.id);
    expect(frame.gridStyleId).toBe(style.id);
    await expect(frame.setGridStyleIdAsync('nope')).rejects.toThrow('Unknown grid style');
    await expect(fake.createRectangle().setGridStyleIdAsync(style.id)).rejects.toThrow('frames');
  });

  it('limits modes, as the Starter plan does', () => {
    const fake = installFakeFigma({ modeLimit: 1 });
    const collection = fake.variables.createVariableCollection('Test');
    expect(() => collection.addMode('Second')).toThrow('Limited to 1 modes');
  });
});
