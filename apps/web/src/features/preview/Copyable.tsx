import { createContext, type ReactNode, useContext } from 'react';
import styles from './Copyable.module.css';
import { type CopyFormat, type CopyToken, copyText, FORMAT_LABELS } from './tokenNames';

interface CopyApi {
  format: CopyFormat;
  copy: (token: CopyToken) => void;
}

const CopyContext = createContext<CopyApi | null>(null);

function useCopy(): CopyApi {
  const api = useContext(CopyContext);
  if (!api) throw new Error('Copy buttons must be inside a CopyProvider');
  return api;
}

interface CopyProviderProps {
  format: CopyFormat;
  /** Called with a sentence to show and announce, after every copy attempt. */
  onResult: (message: string) => void;
  children: ReactNode;
}

export function CopyProvider({ format, onResult, children }: CopyProviderProps) {
  const copy = async (token: CopyToken) => {
    const { text, format: used } = copyText(token, format);
    const description = `${token.label} as ${FORMAT_LABELS[used]}`;
    try {
      await navigator.clipboard.writeText(text);
      onResult(`Copied ${description}`);
    } catch {
      onResult(`Could not copy ${description}. Your browser blocked it.`);
    }
  };
  return <CopyContext.Provider value={{ format, copy }}>{children}</CopyContext.Provider>;
}

interface CopyButtonProps {
  token: CopyToken;
  className?: string;
  children: ReactNode;
}

/** A real button that copies the token in the format chosen above the preview. */
export function CopyButton({ token, className, children }: CopyButtonProps) {
  const { format, copy } = useCopy();
  const { format: used } = copyText(token, format);
  return (
    <button
      type="button"
      className={`${styles.copy} ${className ?? ''}`}
      aria-label={`Copy ${token.label} as ${FORMAT_LABELS[used]}`}
      onClick={() => copy(token)}
    >
      {children}
    </button>
  );
}
