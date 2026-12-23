import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Dialog } from '../ui/Dialog';

const proto = HTMLDialogElement.prototype;
const original = { showModal: proto.showModal, close: proto.close };

/** jsdom has no modal dialogs, so this copies the browser: close() fires its event a moment later. */
beforeEach(() => {
  proto.showModal = function showModal() {
    if (this.open) throw new DOMException('Already open', 'InvalidStateError');
    this.setAttribute('open', '');
  };
  proto.close = function close() {
    if (!this.open) return;
    this.removeAttribute('open');
    setTimeout(() => this.dispatchEvent(new Event('close')));
  };
});

afterEach(() => {
  Object.assign(proto, original);
});

it('stays open when React runs effects twice, and closes once when asked', async () => {
  const onClose = vi.fn();
  render(
    <StrictMode>
      <Dialog title="Share" onClose={onClose}>
        Content
      </Dialog>
    </StrictMode>,
  );
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(onClose).not.toHaveBeenCalled();
  expect(screen.getByRole<HTMLDialogElement>('dialog').open).toBe(true);

  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
});
