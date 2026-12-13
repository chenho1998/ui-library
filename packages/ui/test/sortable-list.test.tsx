import * as React from 'react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SortableList, type SortableListProps } from '../src';
import { axeViolations, renderUI } from './utils';

interface Task {
  id: string;
  title: string;
}
const tasks: Task[] = [
  { id: 'a', title: 'Write brief' },
  { id: 'b', title: 'Review designs' },
  { id: 'c', title: 'Ship' },
];

function Harness(props: Partial<SortableListProps<Task>>) {
  const [items, setItems] = React.useState(tasks);
  return (
    <>
      <SortableList
        aria-label="Tasks"
        items={items}
        getKey={(t) => t.id}
        getLabel={(t) => t.title}
        renderItem={(t) => <span>{t.title}</span>}
        {...props}
        onReorder={(next, move) => {
          setItems(next);
          props.onReorder?.(next, move);
        }}
      />
      <button type="button">Elsewhere</button>
    </>
  );
}

const order = () => screen.getAllByRole('listitem').map((li) => li.textContent);
const live = () => document.querySelector('[aria-live="assertive"]')!.textContent;
const handle = (name: string) => screen.getByRole('button', { name: `Reorder ${name}` });

describe('SortableList keyboard', () => {
  it('picks up with Space, moves with the arrows, drops with Space, and announces each step', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    const { container } = renderUI(<Harness onReorder={onReorder} />);
    expect(screen.getByRole('list', { name: 'Tasks' })).toBeInTheDocument();
    expect(handle('Write brief')).toHaveAccessibleDescription(
      'Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.',
    );

    handle('Write brief').focus();
    await user.keyboard(' ');
    expect(handle('Write brief')).toHaveAttribute('aria-pressed', 'true');
    expect(live()).toBe('Picked up Write brief. Position 1 of 3.');

    await user.keyboard('{ArrowDown}');
    expect(order()).toEqual(['Review designs', 'Write brief', 'Ship']);
    expect(live()).toBe('Write brief, position 2 of 3.');
    expect(handle('Write brief')).toHaveFocus();
    expect(onReorder).not.toHaveBeenCalled();

    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(live()).toBe('Write brief, position 3 of 3.');
    await user.keyboard(' ');
    expect(onReorder).toHaveBeenCalledTimes(1);
    expect(onReorder.mock.calls[0]![0].map((t: Task) => t.id)).toEqual(['b', 'c', 'a']);
    expect(onReorder.mock.calls[0]![1]).toEqual({ from: 0, to: 2, key: 'a' });
    expect(live()).toBe('Dropped Write brief at position 3 of 3.');
    expect(handle('Write brief')).toHaveAttribute('aria-pressed', 'false');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('jumps with Home and End and works with Enter', async () => {
    const user = userEvent.setup();
    renderUI(<Harness />);
    handle('Ship').focus();
    await user.keyboard('{Enter}{Home}');
    expect(order()).toEqual(['Ship', 'Write brief', 'Review designs']);
    await user.keyboard('{End}{Enter}');
    expect(order()).toEqual(['Write brief', 'Review designs', 'Ship']);
    expect(live()).toBe('Dropped Ship at position 3 of 3.');
  });

  it('puts the item back on Escape without calling onReorder', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();
    renderUI(<Harness onReorder={onReorder} />);
    handle('Review designs').focus();
    await user.keyboard(' {ArrowUp}');
    expect(order()).toEqual(['Review designs', 'Write brief', 'Ship']);
    await user.keyboard('{Escape}');
    expect(order()).toEqual(['Write brief', 'Review designs', 'Ship']);
    expect(live()).toBe('Cancelled. Review designs is back at position 2 of 3.');
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('cancels when focus leaves the list', async () => {
    const user = userEvent.setup();
    renderUI(<Harness />);
    handle('Write brief').focus();
    await user.keyboard(' {ArrowDown}');
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    await waitFor(() => expect(order()).toEqual(['Write brief', 'Review designs', 'Ship']));
    expect(live()).toBe('Cancelled. Write brief is back at position 1 of 3.');
  });

  it('does nothing when disabled', async () => {
    renderUI(<Harness disabled />);
    for (const button of screen.getAllByRole('button', { name: /Reorder/ })) expect(button).toBeDisabled();
  });
});

describe('SortableList pointer', () => {
  it('drags an item by its handle, shifts the others, and drops it where it lands', () => {
    const onReorder = vi.fn();
    renderUI(<Harness onReorder={onReorder} />);
    // Rows 40px tall with 8px gaps.
    screen.getAllByRole('listitem').forEach((li, i) => {
      li.getBoundingClientRect = () => ({ top: i * 48, bottom: i * 48 + 40, height: 40, left: 0, right: 300, width: 300, x: 0, y: i * 48, toJSON: () => ({}) });
    });
    const grip = handle('Write brief');
    fireEvent.pointerDown(grip, { button: 0, clientY: 20, pointerId: 1 });
    expect(grip).toHaveFocus();
    fireEvent.pointerMove(grip, { clientY: 80, pointerId: 1 });
    const [first, second, third] = screen.getAllByRole('listitem');
    expect(first).toHaveStyle({ transform: 'translateY(60px)' });
    expect(first).toHaveAttribute('data-moving');
    expect(second).toHaveStyle({ transform: 'translateY(-48px)' });
    expect(third!.style.transform).toBe('');
    // Never past the end of the list.
    fireEvent.pointerMove(grip, { clientY: 500, pointerId: 1 });
    expect(first).toHaveStyle({ transform: 'translateY(96px)' });
    act(() => {
      fireEvent.pointerUp(grip, { clientY: 500, pointerId: 1 });
    });
    expect(order()).toEqual(['Review designs', 'Ship', 'Write brief']);
    expect(onReorder.mock.calls[0]![1]).toEqual({ from: 0, to: 2, key: 'a' });
    expect(screen.getAllByRole('listitem').every((li) => !li.style.transform)).toBe(true);
  });

  it('does not reorder when dropped where it started, or when the drag is cancelled', () => {
    const onReorder = vi.fn();
    renderUI(<Harness onReorder={onReorder} />);
    screen.getAllByRole('listitem').forEach((li, i) => {
      li.getBoundingClientRect = () => ({ top: i * 48, bottom: i * 48 + 40, height: 40, left: 0, right: 300, width: 300, x: 0, y: i * 48, toJSON: () => ({}) });
    });
    const grip = handle('Ship');
    fireEvent.pointerDown(grip, { button: 0, clientY: 116, pointerId: 1 });
    fireEvent.pointerMove(grip, { clientY: 110, pointerId: 1 });
    fireEvent.pointerUp(grip, { clientY: 110, pointerId: 1 });
    fireEvent.pointerDown(grip, { button: 0, clientY: 116, pointerId: 1 });
    fireEvent.pointerMove(grip, { clientY: 0, pointerId: 1 });
    fireEvent.pointerCancel(grip, { pointerId: 1 });
    expect(onReorder).not.toHaveBeenCalled();
    expect(order()).toEqual(['Write brief', 'Review designs', 'Ship']);
  });
});
