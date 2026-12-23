import { X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import styles from './Dialog.module.css';

interface DialogProps {
  title: string;
  onClose: () => void;
  /** CSS width, for dialogs that need more room than the default. */
  width?: string;
  children: ReactNode;
}

/** A native modal dialog, which traps focus, closes on Escape and restores focus for us. */
export function Dialog({ title, onClose, width, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    // React runs effects twice in development, and an open dialog cannot be opened again.
    if (!dialog || dialog.open) return;
    // jsdom has no showModal, and browsers without it still get a visible dialog.
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }, []);

  /** Closing natively gives focus back to the button that opened the dialog, then calls onClose. */
  function close() {
    if (typeof ref.current?.close === 'function') ref.current.close();
    else onClose();
  }

  return (
    // Escape and the close button already cover the keyboard; the backdrop click is a pointer extra.
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    <dialog
      ref={ref}
      className={styles.dialog}
      style={width ? { width } : undefined}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} aria-label="Close" onClick={close}>
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
