import type { DesignDocument } from '@dsg/core';
import { Clipboard } from 'lucide-react';
import { useMemo } from 'react';
import { createShareLink } from '../../state/shareLink';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { CopyStatusMessage } from './CopyStatusMessage';
import styles from './Export.module.css';
import { useClipboard } from './useClipboard';

export function ShareDialog({
  document,
  onClose,
}: {
  document: DesignDocument;
  onClose: () => void;
}) {
  const link = useMemo(() => createShareLink(document), [document]);
  const { status, copy } = useClipboard();

  return (
    <Dialog title="Share" onClose={onClose}>
      <p className={styles.help}>
        Anyone with this link can open a copy of your design. Nothing is stored on a server.
      </p>
      <label className={styles.linkLabel}>
        Link
        <input
          className={styles.link}
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
        />
      </label>
      <div className={styles.actions}>
        <Button
          variant="solid"
          icon={<Clipboard size={14} aria-hidden="true" />}
          onClick={() => copy(link)}
        >
          Copy link
        </Button>
      </div>
      <CopyStatusMessage status={status} text={link} />
    </Dialog>
  );
}
