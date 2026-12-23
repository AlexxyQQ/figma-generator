import type { DesignSystem } from '@dsg/core';
import type { ExportFile, RegisteredTarget } from '@dsg/exporters/code';
import { Clipboard, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { CopyStatusMessage } from './CopyStatusMessage';
import styles from './Export.module.css';
import { ExportOptions } from './ExportOptions';
import { rememberedOptions, rememberOptions } from './exportChoice';
import { FileList } from './FileList';
import { downloadBlob, useClipboard } from './useClipboard';
import type { CodeExporters } from './useCodeExporters';

/** A browser draws a few hundred kB of text slowly. Copy and download always give the whole file. */
const PREVIEW_LIMIT = 60_000;

/** The README explains the export, but the code is what people came for. */
function mostUsefulFile(files: readonly ExportFile[]): string | undefined {
  return (files.find((file) => !/^readme(\.|$)/i.test(file.path)) ?? files[0])?.path;
}

type Build = { files: ExportFile[] } | { error: string };

function build(target: RegisteredTarget, designSystem: DesignSystem, options: object): Build {
  try {
    return { files: target.build(designSystem, options) };
  } catch {
    return { error: 'Could not build this export. Try other options or another style.' };
  }
}

interface CodePanelProps {
  target: RegisteredTarget;
  code: CodeExporters;
  designSystem: DesignSystem;
}

export function CodePanel({ target, code, designSystem }: CodePanelProps) {
  const [options, setOptions] = useState(() => rememberedOptions(target.id));
  const [chosenPath, setChosenPath] = useState<string>();
  const [zipStatus, setZipStatus] = useState('');

  const result = useMemo(
    () => build(target, designSystem, options),
    [target, designSystem, options],
  );
  const files = 'files' in result ? result.files : [];
  const selected =
    files.find((file) => file.path === chosenPath) ??
    files.find((file) => file.path === mostUsefulFile(files));

  function changeOptions(next: Record<string, unknown>) {
    setOptions(next);
    rememberOptions(target.id, next);
    setZipStatus('');
  }

  function downloadZip() {
    const folder = code.safeFileName(designSystem.meta.name);
    try {
      const bytes = code.zipFiles(files, designSystem.meta.name);
      downloadBlob(`${folder}.zip`, new Blob([bytes as BlobPart], { type: 'application/zip' }));
      setZipStatus(
        `Downloaded ${folder}.zip with ${files.length} ${files.length === 1 ? 'file' : 'files'}.`,
      );
    } catch {
      setZipStatus('Could not make the zip file.');
    }
  }

  return (
    <div className={styles.panel}>
      <ExportOptions defaults={target.defaultOptions} values={options} onChange={changeOptions} />
      {'error' in result ? (
        <Notice tone="error">{result.error}</Notice>
      ) : (
        <>
          <div className={styles.browser}>
            <FileList
              files={files}
              selected={selected?.path ?? ''}
              onSelect={(path) => setChosenPath(path)}
            />
            {selected && <FileView key={selected.path} file={selected} />}
          </div>
          <div className={styles.actions}>
            <Button
              variant="solid"
              icon={<Download size={14} aria-hidden="true" />}
              onClick={downloadZip}
            >
              Download .zip
            </Button>
          </div>
          <p role="status" className={styles.status}>
            {zipStatus}
          </p>
        </>
      )}
    </div>
  );
}

function FileView({ file }: { file: ExportFile }) {
  const { status, copy } = useClipboard();
  const isCut = file.content.length > PREVIEW_LIMIT;

  return (
    <div className={styles.fileView}>
      <div className={styles.fileHeader}>
        <h4 className={styles.fileName}>{file.path}</h4>
        <Button
          icon={<Clipboard size={14} aria-hidden="true" />}
          onClick={() => copy(file.content)}
        >
          Copy file
        </Button>
      </div>
      <CopyStatusMessage status={status} text={file.content} />
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling box must be reachable by keyboard */}
      <section className={styles.code} tabIndex={0} aria-label={`Contents of ${file.path}`}>
        <pre>
          <code>{isCut ? file.content.slice(0, PREVIEW_LIMIT) : file.content}</code>
        </pre>
      </section>
      {isCut && (
        <p className={styles.help}>
          Showing the first {PREVIEW_LIMIT.toLocaleString('en')} characters. Copy file gives you all
          of it.
        </p>
      )}
    </div>
  );
}
