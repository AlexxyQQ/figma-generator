import { type DesignDocument, type DesignSystem, generate } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { PLUGIN_DATA_KEY } from '../keys';
import type { RunReport } from '../report';
import { createDesignSystem } from '../run';
import { type FakeFigma, type FakeFigmaOptions, installFakeFigma } from './fake-figma';
import type { FakeNode } from './fake-node';

const preset = PRESETS[0] as (typeof PRESETS)[number];

export function makeDesignSystem(changes: DesignDocument['changes'] = {}): DesignSystem {
  return generate(preset, {
    schemaVersion: 1,
    name: 'Test system',
    presetId: preset.id,
    variantId: 'default',
    presetVersion: preset.version,
    changes,
  });
}

export function setup(options?: FakeFigmaOptions): FakeFigma {
  return installFakeFigma(options);
}

export function runPlugin(designSystem: DesignSystem = makeDesignSystem()): Promise<RunReport> {
  return createDesignSystem(designSystem, () => {});
}

export interface Keyed {
  getPluginData(key: string): string;
}

export const keyOf = (item: Keyed): string => item.getPluginData(PLUGIN_DATA_KEY);

export function byKey<T extends Keyed>(items: readonly T[], key: string): T {
  const found = items.find((item) => keyOf(item) === key);
  if (!found) throw new Error(`Nothing has the key "${key}"`);
  return found;
}

export function nodesOfType(fake: FakeFigma, type: string): FakeNode[] {
  return fake.allNodes().filter((node) => node.type === type && keyOf(node) !== '');
}

/** Counts that must not change when the plugin runs a second time on the same file. */
export function snapshotCounts(fake: FakeFigma) {
  return {
    nodes: fake.allNodes().length,
    pages: fake.root.children.length,
    collections: fake.collections.filter((c) => !c.removed).length,
    variables: fake.variableList.filter((v) => !v.removed).length,
    styles: fake.styles.filter((s) => !s.removed).length,
  };
}
