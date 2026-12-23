import { useEffect, useState } from 'react';
import styles from './App.module.css';
import { Editor } from './features/editor/Editor';
import { GalleryPage } from './features/gallery/GalleryPage';
import { createDocument } from './state/changes';
import { clearShareLink, readShareLink } from './state/shareLink';
import { useSession } from './state/useSession';
import { type LinkProblem, LinkProblemNotice } from './ui/LinkProblemNotice';

/** Reads the share link in the address bar once, so the first render already knows what to show. */
function readStartLink() {
  const result = readShareLink(window.location.hash);
  if (result.status !== 'none') clearShareLink();
  return result;
}

export function App() {
  const [startLink] = useState(readStartLink);
  const session = useSession(startLink.status === 'ok' ? startLink.document : null);
  const [linkProblem, setLinkProblem] = useState<LinkProblem | null>(
    startLink.status === 'damaged' || startLink.status === 'unknownStyle' ? startLink.status : null,
  );
  const { open, document } = session;

  // A link pasted into an already open tab changes only the hash.
  useEffect(() => {
    function onHashChange() {
      const result = readShareLink(window.location.hash);
      if (result.status === 'none') return;
      clearShareLink();
      if (result.status === 'ok') {
        setLinkProblem(null);
        open(result.document);
      } else {
        setLinkProblem(result.status);
      }
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [open]);

  if (document) {
    return (
      <>
        <Editor session={session} document={document} />
        {linkProblem && (
          <div className={styles.floatingNotice}>
            <LinkProblemNotice problem={linkProblem} onDismiss={() => setLinkProblem(null)} />
          </div>
        )}
      </>
    );
  }

  return (
    <GalleryPage
      linkProblem={linkProblem}
      onDismissProblem={() => setLinkProblem(null)}
      onChoose={(preset, variant) => open(createDocument(preset, variant))}
      onContinue={open}
    />
  );
}
