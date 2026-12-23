import type { DesignSystem } from '@dsg/core';
import { parseFigmaPayload } from '@dsg/exporters';
import type { ToPlugin, ToUi } from '../messages';
import type { RunReport } from '../report';
import { byId, fillList } from './dom';

const payloadInput = byId<HTMLTextAreaElement>('payload');
const fileInput = byId<HTMLInputElement>('file');
const problem = byId('problem');
const summary = byId('summary');
const createButton = byId<HTMLButtonElement>('create');
const progress = byId('progress');
const progressText = byId('progress-text');
const result = byId('result');

let designSystem: DesignSystem | undefined;

function send(message: ToPlugin): void {
  parent.postMessage({ pluginMessage: message }, '*');
}

function validate(): void {
  result.hidden = true;
  const text = payloadInput.value.trim();
  designSystem = undefined;
  problem.hidden = true;
  summary.hidden = true;
  createButton.disabled = true;
  if (!text) return;

  const parsed = parseFigmaPayload(text);
  if (!parsed.ok) {
    problem.textContent = parsed.message;
    problem.hidden = false;
    return;
  }
  designSystem = parsed.designSystem;
  const { meta } = parsed.designSystem;
  byId('summary-name').textContent = meta.name;
  byId('summary-style').textContent = meta.presetName;
  byId('summary-disclaimer').textContent = meta.disclaimer;
  summary.hidden = false;
  createButton.disabled = false;
}

function setRunning(running: boolean): void {
  createButton.disabled = running || !designSystem;
  payloadInput.disabled = running;
  fileInput.disabled = running;
  progress.hidden = !running;
  if (running) result.hidden = true;
}

function showResult(title: string, text: string, report?: RunReport, failed = false): void {
  byId('result-title').textContent = title;
  byId('result-text').textContent = text;
  const notes = report?.notes ?? [];
  const warnings = report?.warnings ?? [];
  fillList(byId('notes'), notes);
  fillList(byId('warnings'), warnings);
  byId('notes-block').hidden = notes.length === 0;
  byId('warnings-block').hidden = warnings.length === 0;
  result.classList.toggle('failed', failed);
  result.hidden = false;
  result.focus();
}

function handleMessage(message: ToUi): void {
  if (message.type === 'progress') {
    progressText.textContent = message.message;
    return;
  }
  setRunning(false);
  if (message.type === 'failed') {
    showResult('Could not finish', message.message, undefined, true);
    return;
  }
  const { created, updated } = message.report;
  showResult(
    'Design system ready',
    `Created ${created} items and refreshed ${updated}. Run it again any time to update.`,
    message.report,
  );
}

payloadInput.addEventListener('input', validate);
fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  payloadInput.value = await file.text();
  fileInput.value = '';
  validate();
});
createButton.addEventListener('click', () => {
  if (!designSystem) return;
  setRunning(true);
  progressText.textContent = 'Starting…';
  send({ type: 'create', designSystem });
});
window.addEventListener('message', (event: MessageEvent<{ pluginMessage?: ToUi }>) => {
  if (event.data?.pluginMessage) handleMessage(event.data?.pluginMessage);
});
