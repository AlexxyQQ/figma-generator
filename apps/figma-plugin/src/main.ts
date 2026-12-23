import type { ToPlugin, ToUi } from './messages';
import { createDesignSystem } from './run';

function send(message: ToUi): void {
  figma.ui.postMessage(message);
}

let running = false;
let lastStep = 'starting';

async function handleCreate(message: Extract<ToPlugin, { type: 'create' }>): Promise<void> {
  if (running) return;
  running = true;
  try {
    const report = await createDesignSystem(message.designSystem, (step) => {
      lastStep = step;
      send({ type: 'progress', message: step });
    });
    send({ type: 'done', report });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    send({
      type: 'failed',
      message: `Stopped while "${lastStep}": ${reason} Nothing was deleted. Fix the problem and run it again to finish.`,
    });
  } finally {
    running = false;
  }
}

figma.showUI(__html__, { width: 420, height: 560, themeColors: true });
figma.ui.onmessage = (message: ToPlugin) => {
  if (message.type === 'create') void handleCreate(message);
  else figma.closePlugin();
};
