import * as React from 'react';

export interface Disclosure {
  /** Whether it is open. */
  open: boolean;
  /** Set it directly; matches the `onOpenChange` prop of Dialog, Drawer, Popover and menus. */
  setOpen: (open: boolean) => void;
  show: () => void;
  hide: () => void;
  toggle: () => void;
}

/**
 * Open/closed state for dialogs, drawers, popovers and disclosures.
 * `const dialog = useDisclosure(); <Dialog open={dialog.open} onOpenChange={dialog.setOpen}>`.
 */
export function useDisclosure(initialOpen = false, options: { onOpen?: () => void; onClose?: () => void } = {}): Disclosure {
  const [open, setOpenState] = React.useState(initialOpen);
  // State only changes through setOpen, so this ref always holds the latest value for the callbacks below.
  const openRef = React.useRef(initialOpen);
  const callbacks = React.useRef(options);
  React.useLayoutEffect(() => {
    callbacks.current = options;
  });
  const setOpen = React.useCallback((next: boolean) => {
    if (openRef.current === next) return;
    openRef.current = next;
    setOpenState(next);
    (next ? callbacks.current.onOpen : callbacks.current.onClose)?.();
  }, []);
  const show = React.useCallback(() => setOpen(true), [setOpen]);
  const hide = React.useCallback(() => setOpen(false), [setOpen]);
  const toggle = React.useCallback(() => setOpen(!openRef.current), [setOpen]);
  return React.useMemo(() => ({ open, setOpen, show, hide, toggle }), [open, setOpen, show, hide, toggle]);
}

/**
 * Whether a CSS media query matches, kept up to date, e.g. `useMediaQuery('(min-width: 48em)')`.
 * `defaultValue` is used during server rendering and before hydration.
 */
export function useMediaQuery(query: string, { defaultValue = false }: { defaultValue?: boolean } = {}): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return React.useSyncExternalStore(
    subscribe,
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : defaultValue),
    () => defaultValue,
  );
}

export interface Clipboard {
  /** Copies text; resolves `true` once it is on the clipboard. */
  copy: (text: string) => Promise<boolean>;
  /** `true` for `timeout` ms after a successful copy. */
  copied: boolean;
  /** Why the last copy failed (no clipboard access, permission denied). */
  error: Error | null;
  reset: () => void;
}

/** Copies text to the clipboard and remembers, for `timeout` ms, that it did. */
export function useClipboard({ timeout = 2000 }: { timeout?: number } = {}): Clipboard {
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  const reset = React.useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setCopied(false);
    setError(null);
  }, []);

  const copy = React.useCallback(
    async (text: string) => {
      try {
        if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) throw new Error('Clipboard is not available');
        await navigator.clipboard.writeText(text);
      } catch (err) {
        setCopied(false);
        setError(err instanceof Error ? err : new Error(String(err)));
        return false;
      }
      setError(null);
      setCopied(true);
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), timeout);
      return true;
    },
    [timeout],
  );

  return { copy, copied, error, reset };
}

/** The value, updated only after it has stopped changing for `delay` ms, e.g. to search as the user types. */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
