import * as React from 'react';
import { act, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ArrowLeftIcon, ArrowRightIcon, AspectRatio, CopyButton, DownloadIcon, GlobeIcon, GripVerticalIcon, HeartIcon, ImageIcon,
  LinkIcon, LockIcon, LogOutIcon, MailIcon, Toggle, UserIcon, useClipboard, useDebouncedValue, useDisclosure, useMediaQuery,
} from '../src';
import { axeViolations, renderUI } from './utils';

afterEach(() => {
  vi.useRealTimers();
});

describe('Toggle', () => {
  it('is a toggle button that flips aria-pressed and reports the new state', async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    renderUI(<Toggle onPressedChange={onPressedChange}>Bold</Toggle>);
    const button = screen.getByRole('button', { name: 'Bold' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('data-state', 'on');
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('can be controlled, and does nothing while disabled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [on, setOn] = React.useState(true);
      return (
        <>
          <Toggle pressed={on} onPressedChange={setOn} iconOnly aria-label="Mute">M</Toggle>
          <Toggle disabled aria-label="Locked">L</Toggle>
        </>
      );
    }
    renderUI(<Controlled />);
    const mute = screen.getByRole('button', { name: 'Mute' });
    expect(mute).toHaveAttribute('aria-pressed', 'true');
    expect(mute).toHaveClass('ui-icon-button');
    await user.click(mute);
    expect(mute).toHaveAttribute('aria-pressed', 'false');
    const locked = screen.getByRole('button', { name: 'Locked' });
    await user.click(locked);
    expect(locked).toHaveAttribute('aria-pressed', 'false');
  });

  it('respects preventDefault in onClick', async () => {
    const user = userEvent.setup();
    renderUI(<Toggle onClick={(e) => e.preventDefault()}>Pin</Toggle>);
    await user.click(screen.getByRole('button', { name: 'Pin' }));
    expect(screen.getByRole('button', { name: 'Pin' })).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('AspectRatio', () => {
  it('sets the ratio on the box', () => {
    renderUI(
      <AspectRatio ratio={4 / 3} data-testid="box">
        <img src="data:," alt="Map" />
      </AspectRatio>,
    );
    const box = screen.getByTestId('box');
    expect(box).toHaveClass('ui-aspect-ratio');
    expect(box.getAttribute('style')).toMatch(/aspect-ratio: 1\.333/);
  });
});

describe('Hooks', () => {
  it('useDisclosure opens, closes and toggles, calling onOpen and onClose once per change', () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const { result } = renderHook(() => useDisclosure(false, { onOpen, onClose }));
    act(() => result.current.show());
    act(() => result.current.show());
    expect(result.current.open).toBe(true);
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => result.current.toggle());
    expect(result.current.open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => result.current.setOpen(true));
    act(() => result.current.hide());
    expect(result.current.open).toBe(false);
    expect(onOpen).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('useMediaQuery follows the media query as it changes', () => {
    const listeners = new Set<() => void>();
    let matches = false;
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      get matches() { return matches; },
      media: query,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    })) as unknown as typeof window.matchMedia;
    try {
      const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 48em)'));
      expect(result.current).toBe(false);
      act(() => {
        matches = true;
        listeners.forEach((fn) => fn());
      });
      expect(result.current).toBe(true);
      unmount();
      expect(listeners.size).toBe(0);
    } finally {
      window.matchMedia = original;
    }
  });

  it('useClipboard reports success, resets after the timeout, and reports failures', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const { result } = renderHook(() => useClipboard({ timeout: 500 }));
    await act(async () => {
      expect(await result.current.copy('hello')).toBe(true);
    });
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(result.current.copied).toBe(true);
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.copied).toBe(false);

    writeText.mockRejectedValueOnce(new Error('Permission denied'));
    await act(async () => {
      expect(await result.current.copy('again')).toBe(false);
    });
    expect(result.current.copied).toBe(false);
    expect(result.current.error?.message).toBe('Permission denied');
  });

  it('useDebouncedValue updates only after the value settles', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 200), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    act(() => vi.advanceTimersByTime(150));
    rerender({ v: 'abc' });
    act(() => vi.advanceTimersByTime(150));
    expect(result.current).toBe('a');
    act(() => vi.advanceTimersByTime(50));
    expect(result.current).toBe('abc');
  });
});

describe('CopyButton with useClipboard', () => {
  it('only confirms the copy when the clipboard accepted it', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockRejectedValue(new Error('Denied'));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    renderUI(<CopyButton value="x" label="Copy" onCopy={onCopy} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onCopy).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copy' })).not.toHaveAttribute('data-copied');
  });
});

describe('New icons', () => {
  const icons = { ArrowLeftIcon, ArrowRightIcon, DownloadIcon, MailIcon, LockIcon, UserIcon, LogOutIcon, LinkIcon, HeartIcon, GripVerticalIcon, ImageIcon, GlobeIcon };

  it.each(Object.entries(icons))('%s is decorative by default and named with label', (_, Icon) => {
    const { container } = renderUI(
      <>
        <Icon />
        <Icon label="Named" size="lg" />
      </>,
    );
    const [plain, named] = container.querySelectorAll('svg');
    expect(plain).toHaveAttribute('aria-hidden', 'true');
    expect(named).toHaveAttribute('role', 'img');
    expect(named).toHaveAttribute('width', '24');
  });
});

describe('v0.5 small additions: accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = renderUI(
      <div>
        <Toggle>Bold</Toggle>
        <Toggle variant="outline" defaultPressed iconOnly aria-label="Italic">I</Toggle>
        <AspectRatio ratio={1}>
          <img src="data:," alt="Square" />
        </AspectRatio>
        <MailIcon label="Mail" />
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
