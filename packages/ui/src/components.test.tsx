import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Badge, Button, Card, CardTitle, Checkbox, Input } from './index';

/** What a screen reader reads as the description: the text of every element `aria-describedby` names. */
function description(element: HTMLElement): string {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim();
}

describe('Button', () => {
  it('is a plain button by default, so it does not submit forms', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.getAttribute('type')).toBe('button');
    expect(button.className).toBe('ds-button ds-button--primary');
  });

  it('passes native props and the ref through', async () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button variant="danger" onClick={onClick} ref={ref} data-state="hover" type="submit">
        Delete
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(ref.current).toBe(button);
    expect(button.classList.contains('ds-button--danger')).toBe(true);
    expect(button.getAttribute('type')).toBe('submit');
    expect(button.dataset.state).toBe('hover');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not click when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Input', () => {
  it('connects the label and the hint', () => {
    render(<Input label="Email" hint="We send receipts here" />);
    const input = screen.getByLabelText('Email');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(description(input)).toBe('We send receipts here');
  });

  it('shows the error instead of the hint and marks the field invalid', () => {
    render(<Input label="Email" hint="We send receipts here" error="Enter a full email" />);
    const input = screen.getByLabelText('Email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(description(input)).toBe('Error: Enter a full email');
  });

  it('keeps a description the caller passes in', () => {
    render(
      <>
        <p id="rules">Use your work address</p>
        <Input label="Email" hint="Required" aria-describedby="rules" />
      </>,
    );
    expect(description(screen.getByLabelText('Email'))).toBe('Use your work address Required');
  });

  it('gives each field its own id and forwards the ref and native props', async () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <>
        <Input label="First" hint="a" ref={ref} placeholder="Type here" />
        <Input label="Second" hint="b" />
      </>,
    );
    const first = screen.getByLabelText<HTMLInputElement>('First');
    expect(first.id).not.toBe(screen.getByLabelText('Second').id);
    expect(ref.current).toBe(first);
    await userEvent.type(first, 'hi');
    expect(first.value).toBe('hi');
  });
});

describe('Checkbox', () => {
  it('toggles through its label and forwards the ref', async () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Weekly summary" ref={ref} />);
    await userEvent.click(screen.getByText('Weekly summary'));
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Weekly summary' });
    expect(box.checked).toBe(true);
    expect(ref.current).toBe(box);
  });

  it('sets and clears the mixed state', () => {
    const { rerender } = render(<Checkbox label="All" indeterminate />);
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'All' });
    expect(box.indeterminate).toBe(true);
    rerender(<Checkbox label="All" />);
    expect(box.indeterminate).toBe(false);
  });

  it('cannot be toggled when disabled', async () => {
    render(<Checkbox label="Locked" disabled />);
    await userEvent.click(screen.getByText('Locked'));
    expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(false);
  });
});

describe('Card and Badge', () => {
  it('lets the page choose the heading level', () => {
    render(
      <Card>
        <CardTitle as="h4">Title</CardTitle>
      </Card>,
    );
    const heading = screen.getByRole('heading', { level: 4, name: 'Title' });
    expect(heading.classList.contains('ds-card__title')).toBe(true);
  });

  it('adds the tone as a class and keeps other classes', () => {
    render(
      <Badge tone="success" className="mine">
        Paid
      </Badge>,
    );
    expect(screen.getByText('Paid').className).toBe('ds-badge ds-badge--success mine');
  });
});
