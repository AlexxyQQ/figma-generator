import type { ExportFile } from '@dsg/exporters/code';
import { File } from 'lucide-react';
import styles from './Export.module.css';

function splitPath(path: string): { folder: string; name: string } {
  const slash = path.lastIndexOf('/');
  return { folder: path.slice(0, slash + 1), name: path.slice(slash + 1) };
}

/** Files in the order given, with a folder heading wherever the folder changes. */
function groupByFolder(files: readonly ExportFile[]) {
  const groups: { folder: string; files: ExportFile[] }[] = [];
  for (const file of files) {
    const { folder } = splitPath(file.path);
    const last = groups[groups.length - 1];
    if (last && last.folder === folder) last.files.push(file);
    else groups.push({ folder, files: [file] });
  }
  return groups;
}

interface FileListProps {
  files: readonly ExportFile[];
  selected: string;
  onSelect: (path: string) => void;
}

export function FileList({ files, selected, onSelect }: FileListProps) {
  return (
    <nav aria-label="Files" className={styles.fileList}>
      {groupByFolder(files).map((group) => (
        <div key={group.folder}>
          {group.folder && <p className={styles.folder}>{group.folder}</p>}
          <ul className={styles.fileItems} aria-label={group.folder || 'Top folder'}>
            {group.files.map((file) => (
              <li key={file.path}>
                <button
                  type="button"
                  className={styles.fileButton}
                  aria-current={file.path === selected ? 'true' : undefined}
                  onClick={() => onSelect(file.path)}
                >
                  <File size={14} aria-hidden="true" />
                  <span>{splitPath(file.path).name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
