import { Button } from './Button';
import { Notice } from './Notice';

export type LinkProblem = 'damaged' | 'unknownStyle';

const PROBLEM_TEXT: Record<LinkProblem, string> = {
  damaged: "That link is damaged or incomplete, so we couldn't open the design.",
  unknownStyle: "That design uses a style this version doesn't have.",
};

export function LinkProblemNotice({
  problem,
  onDismiss,
}: {
  problem: LinkProblem;
  onDismiss: () => void;
}) {
  return (
    <Notice tone="error">
      <span>{PROBLEM_TEXT[problem]}</span>
      <Button variant="quiet" onClick={onDismiss}>
        Dismiss
      </Button>
    </Notice>
  );
}
