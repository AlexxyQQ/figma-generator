export const PLUGIN_DATA_KEY = 'dsg.key';

/** Marks an item as made by this plugin. The key survives renames, so a rerun can find it again. */
export function tagKey(item: PluginDataMixin, key: string): void {
  item.setPluginData(PLUGIN_DATA_KEY, key);
}

/** Empty when the plugin did not make the item. */
export function keyOf(item: PluginDataMixin): string {
  return item.getPluginData(PLUGIN_DATA_KEY);
}

const SECTIONS_KEY = 'dsg.sections';

/** Remembers which content was put on a page the plugin did not make itself. */
export function tagSections(page: PluginDataMixin, sections: string[]): void {
  page.setPluginData(SECTIONS_KEY, sections.join(','));
}

export function sectionsOn(page: PluginDataMixin): string[] {
  const saved = page.getPluginData(SECTIONS_KEY);
  return saved ? saved.split(',') : [];
}
