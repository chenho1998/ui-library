import * as React from 'react';
import { cx } from '../utils';
import { GripVerticalIcon } from '../icons';
import { useLocaleOverrides } from '../theme/ThemeProvider';

export interface SortableMove {
  /** Index the item started at. */
  from: number;
  /** Index it was dropped at. */
  to: number;
  key: string;
}

export interface SortableListProps<T> extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> {
  items: T[];
  getKey: (item: T) => string;
  /** Text for each item, used in its handle's name ("Reorder …") and in what screen readers hear while it moves. */
  getLabel: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Called once per drop that changed the order, with the reordered items. */
  onReorder: (items: T[], move: SortableMove) => void;
  disabled?: boolean;
}

interface Picked {
  key: string;
  from: number;
  draft: string[];
}
interface Drag {
  key: string;
  from: number;
  to: number;
  dy: number;
  shift: number;
}

function moveKey(keys: string[], from: number, to: number) {
  const next = keys.slice();
  const [key] = next.splice(from, 1);
  next.splice(to, 0, key!);
  return next;
}

/**
 * A vertical list the user can reorder: drag an item by its handle, or focus the handle, press Space to pick the item
 * up, move it with the arrow keys (Home and End for the ends), and press Space to drop it or Escape to cancel. Each step
 * is announced to screen readers. `onReorder` fires once per drop.
 */
export function SortableList<T>({ items, getKey, getLabel, renderItem, onReorder, disabled, className, ...rest }: SortableListProps<T>) {
  const locale = useLocaleOverrides();
  const t = {
    reorder: locale.reorder ?? ((name: string) => `Reorder ${name}`),
    instructions: locale.sortableInstructions ?? 'Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.',
    pickedUp: locale.sortablePickedUp ?? ((n: string, p: number, total: number) => `Picked up ${n}. Position ${p} of ${total}.`),
    moved: locale.sortableMoved ?? ((n: string, p: number, total: number) => `${n}, position ${p} of ${total}.`),
    dropped: locale.sortableDropped ?? ((n: string, p: number, total: number) => `Dropped ${n} at position ${p} of ${total}.`),
    cancelled: locale.sortableCancelled ?? ((n: string, p: number, total: number) => `Cancelled. ${n} is back at position ${p} of ${total}.`),
  };
  const id = React.useId();
  const listRef = React.useRef<HTMLUListElement>(null);
  const handles = React.useRef(new Map<string, HTMLButtonElement>());
  const keys = React.useMemo(() => items.map(getKey), [items, getKey]);
  const byKey = React.useMemo(() => new Map(items.map((item) => [getKey(item), item])), [items, getKey]);
  const nameOf = (key: string) => getLabel(byKey.get(key) as T);

  // Keyboard: the picked-up item and a draft order, committed on drop. Pointer: the dragged item and where it would land.
  const [picked, setPicked] = React.useState<Picked | null>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [announcement, setAnnouncement] = React.useState('');
  const pickedRef = React.useRef(picked);
  React.useLayoutEffect(() => {
    pickedRef.current = picked;
  });

  const commit = (key: string, from: number, draft: string[]) => {
    const to = draft.indexOf(key);
    setAnnouncement(t.dropped(nameOf(key), to + 1, keys.length));
    if (to !== from) onReorder(draft.map((k) => byKey.get(k) as T), { from, to, key });
  };
  const cancel = () => {
    const current = pickedRef.current;
    if (!current) return;
    setPicked(null);
    setAnnouncement(t.cancelled(nameOf(current.key), current.from + 1, keys.length));
  };

  // React moves list items in the DOM as the draft order changes, which can drop focus: put it back on the handle.
  React.useLayoutEffect(() => {
    const handle = picked && handles.current.get(picked.key);
    if (handle && document.activeElement !== handle) handle.focus();
  }, [picked]);

  const onKeyDown = (key: string) => (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || drag) return;
    const total = keys.length;
    if (!picked) {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      const from = keys.indexOf(key);
      setPicked({ key, from, draft: keys });
      setAnnouncement(t.pickedUp(nameOf(key), from + 1, total));
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      setPicked(null);
      commit(picked.key, picked.from, picked.draft);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel();
      return;
    }
    const at = picked.draft.indexOf(key);
    const targets: Record<string, number> = { ArrowUp: Math.max(0, at - 1), ArrowDown: Math.min(total - 1, at + 1), Home: 0, End: total - 1 };
    const to = targets[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (to === at) return;
    setPicked({ ...picked, draft: moveKey(picked.draft, at, to) });
    setAnnouncement(t.moved(nameOf(key), to + 1, total));
  };

  // Leaving the list while an item is picked up cancels the move. Checked a frame later, after a reorder refocuses.
  const onBlur = () => {
    if (!pickedRef.current) return;
    requestAnimationFrame(() => {
      const current = pickedRef.current;
      if (current && document.activeElement !== handles.current.get(current.key)) cancel();
    });
  };

  const onPointerDown = (key: string) => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || picked || event.button !== 0 || !listRef.current) return;
    event.preventDefault();
    const handle = event.currentTarget;
    handle.focus();
    const rects = [...listRef.current.children].map((li) => li.getBoundingClientRect());
    const from = keys.indexOf(key);
    const self = rects[from]!;
    const first = rects[0]!;
    const last = rects[rects.length - 1]!;
    const shift = self.height + (rects.length > 1 ? rects[1]!.top - first.bottom : 0);
    const mids = rects.map((r) => r.top + r.height / 2);
    const startY = event.clientY;
    let to = from;
    handle.setPointerCapture?.(event.pointerId);
    setDrag({ key, from, to, dy: 0, shift });
    const move = (e: PointerEvent) => {
      // Kept within the list, so the item cannot be dragged past either end.
      const dy = Math.min(last.bottom - self.bottom, Math.max(first.top - self.top, e.clientY - startY));
      const centre = mids[from]! + dy;
      // One place further for each row whose middle it has reached, in the direction it is going.
      to = mids.reduce((n, mid, i) => (i > from && centre >= mid ? n + 1 : i < from && centre <= mid ? n - 1 : n), from);
      setDrag({ key, from, to, dy, shift });
    };
    const end = (e: PointerEvent) => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      setDrag(null);
      if (e.type === 'pointerup') commit(key, from, moveKey(keys, from, to));
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };

  const offset = (key: string, index: number) => {
    if (!drag) return 0;
    if (key === drag.key) return drag.dy;
    if (drag.from < drag.to && index > drag.from && index <= drag.to) return -drag.shift;
    if (drag.to < drag.from && index >= drag.to && index < drag.from) return drag.shift;
    return 0;
  };

  const order = picked?.draft ?? keys;
  return (
    <>
      <ul ref={listRef} className={cx('ui-sortable', className)} data-dragging={drag ? '' : undefined} {...rest}>
        {order.map((key, index) => {
          const item = byKey.get(key) as T;
          const moving = picked?.key === key || drag?.key === key;
          const dy = offset(key, index);
          return (
            <li key={key} className="ui-sortable__item" data-moving={moving || undefined} style={dy ? { transform: `translateY(${dy}px)` } : undefined}>
              <button
                type="button"
                ref={(el) => {
                  if (el) handles.current.set(key, el);
                  else handles.current.delete(key);
                }}
                className="ui-sortable__handle"
                aria-label={t.reorder(getLabel(item))}
                aria-describedby={`${id}-instructions`}
                aria-pressed={picked?.key === key}
                disabled={disabled}
                onKeyDown={onKeyDown(key)}
                onPointerDown={onPointerDown(key)}
                onBlur={onBlur}
              >
                <GripVerticalIcon size="sm" />
              </button>
              <div className="ui-sortable__content">{renderItem(item, index)}</div>
            </li>
          );
        })}
      </ul>
      <span id={`${id}-instructions`} className="ui-visually-hidden">
        {t.instructions}
      </span>
      <span className="ui-visually-hidden" aria-live="assertive" aria-atomic="true">
        {announcement}
      </span>
    </>
  );
}
