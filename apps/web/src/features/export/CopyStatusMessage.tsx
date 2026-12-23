import styles from './Export.module.css';
import type { CopyStatus } from './useClipboard';

export function CopyStatusMessage({ status, text }: { status: CopyStatus; text: string }) {
  return (
    <div role="status" className={styles.status}>
      {status.kind === 'copied' && <p>Copied to the clipboard.</p>}
      {status.kind === 'failed' && (
        <>
          <p className={styles.failed}>
            Couldn't copy automatically. Select the text below and copy it.
          </p>
          <textarea
            className={styles.fallbackText}
            readOnly
            aria-label="Text to copy"
            value={text}
            rows={4}
            onFocus={(event) => event.target.select()}
          />
        </>
      )}
    </div>
  );
}
