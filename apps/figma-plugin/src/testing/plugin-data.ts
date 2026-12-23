export class PluginDataStore {
  private readonly data = new Map<string, string>();
  getPluginData(key: string): string {
    return this.data.get(key) ?? '';
  }
  setPluginData(key: string, value: string): void {
    this.data.set(key, value);
  }
  getPluginDataKeys(): string[] {
    return [...this.data.keys()];
  }
}
