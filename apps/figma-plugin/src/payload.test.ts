import { parseFigmaPayload } from '@dsg/exporters';
import { describe, expect, it } from 'vitest';

describe('an export made by the first version of the app', () => {
  it('gets a message that asks for a new export, which the window shows as the problem', () => {
    const old = JSON.stringify({
      format: 'design-system-generator',
      formatVersion: 1,
      designSystem: {},
    });
    const result = parseFigmaPayload(old);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain('older version');
      expect(result.message).toContain('Export the design again');
    }
  });
});
