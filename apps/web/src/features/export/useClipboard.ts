import { useState } from 'react';

export type CopyStatus = { kind: 'idle' } | { kind: 'copied' } | { kind: 'failed' };

/** Copies text and reports the result. Clipboard access can be refused, so failure is expected. */
export function useClipboard() {
  const [status, setStatus] = useState<CopyStatus>({ kind: 'idle' });

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus({ kind: 'copied' });
    } catch {
      setStatus({ kind: 'failed' });
    }
  }

  return { status, copy };
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers cancel the download when the address disappears right after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function downloadText(filename: string, text: string, type: string): void {
  downloadBlob(filename, new Blob([text], { type }));
}

export function fileSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'design-system'
  );
}
