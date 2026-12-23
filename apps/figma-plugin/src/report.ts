export interface RunReport {
  warnings: string[];
  notes: string[];
  created: number;
  updated: number;
}

export interface Run {
  report: RunReport;
  /** Keys of every item this run created or refreshed. Used to find leftovers from earlier runs. */
  seen: Set<string>;
  step(message: string): void;
}

export function createRun(step: (message: string) => void): Run {
  return {
    report: { warnings: [], notes: [], created: 0, updated: 0 },
    seen: new Set(),
    step,
  };
}

export function addWarning(run: Run, message: string): void {
  if (!run.report.warnings.includes(message)) run.report.warnings.push(message);
}

export function addNote(run: Run, message: string): void {
  if (!run.report.notes.includes(message)) run.report.notes.push(message);
}
