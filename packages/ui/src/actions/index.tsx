import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cx, useControllableState, type Size } from '../utils';
import { useClipboard } from '../utils/hooks';
import { CheckIcon, CopyIcon } from '../icons';
import { Spinner } from '../feedback/Spinner';
import { useLocaleOverrides } from '../theme/ThemeProvider';

/* ---------- Button ---------- */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Default `'solid'`. */
  variant?: 'solid' | 'outline' | 'ghost' | 'link';
  /** Colour meaning. Default `'accent'`. */
  tone?: 'accent' | 'neutral' | 'danger';
  /** Height 32 / 40 / 48 px. Default `'md'`. */
  size?: Size;
  /** Shows a spinner, sets `aria-busy` and ignores clicks. Keeps the button's width. */
  loading?: boolean;
  /** Stretch to the container's width. */
  fullWidth?: boolean;
  /** Icon before the label. */
  startIcon?: React.ReactNode;
  /** Icon after the label. */
  endIcon?: React.ReactNode;
  /** Render the child element (e.g. a router link) with button styles. */
  asChild?: boolean;
}

/** Triggers an action. For navigation use `Link`; for icon-only buttons use `IconButton`. */
export const Button = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    tone = 'accent',
    size = 'md',
    loading = false,
    fullWidth,
    startIcon,
    endIcon,
    asChild,
    disabled,
    type,
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? 'button')}
      className={cx('ui-button', className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-loading={loading || undefined}
      data-full-width={fullWidth || undefined}
      disabled={asChild ? undefined : disabled}
      aria-disabled={asChild && disabled ? true : undefined}
      aria-busy={loading || undefined}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (loading || disabled) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {loading ? <Spinner size="sm" decorative className="ui-button__spinner" /> : startIcon}
      <Slottable>{children}</Slottable>
      {endIcon}
    </Comp>
  );
});

/* ---------- IconButton ---------- */
export interface IconButtonProps extends Omit<ButtonProps, 'startIcon' | 'endIcon' | 'fullWidth' | 'children'> {
  /** Required accessible name, since the button has no visible text. */
  'aria-label': string;
  /** The icon. */
  children: React.ReactNode;
}

/** A square button that holds only an icon. */
export const IconButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'ghost', tone = 'neutral', className, ...rest },
  ref,
) {
  return <Button ref={ref} variant={variant} tone={tone} className={cx('ui-icon-button', className)} {...rest} />;
});

/* ---------- Toggle ---------- */
export interface ToggleProps extends Omit<ButtonProps, 'variant' | 'tone' | 'asChild' | 'loading' | 'onChange'> {
  /** Pressed state (controlled). */
  pressed?: boolean;
  /** Initial pressed state (uncontrolled). Default `false`. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Default `'ghost'`. */
  variant?: 'ghost' | 'outline';
  /** Square, icon-only button: give it an `aria-label`. */
  iconOnly?: boolean;
}

/**
 * A button that stays pressed until clicked again, e.g. Bold or Mute. Screen readers announce it as a toggle button
 * (`aria-pressed`). For several related toggles use `ToggleGroup`; for a setting that applies at once, `Switch`.
 */
export const Toggle = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { pressed, defaultPressed = false, onPressedChange, variant = 'ghost', iconOnly, className, onClick, ...rest },
  ref,
) {
  const [on, setOn] = useControllableState(pressed, defaultPressed, onPressedChange);
  return (
    <Button
      ref={ref}
      variant={variant}
      tone="neutral"
      aria-pressed={on}
      data-state={on ? 'on' : 'off'}
      className={cx('ui-toggle', iconOnly && 'ui-icon-button', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOn(!on);
      }}
      {...rest}
    />
  );
});

/* ---------- ButtonGroup ---------- */
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Join the buttons into one control with shared borders. Default `false` (spaced). */
  attached?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

/** Groups related buttons. Give it an `aria-label` when the group needs a name. */
export const ButtonGroup = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { attached = false, orientation = 'horizontal', className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      className={cx('ui-button-group', className)}
      data-attached={attached || undefined}
      data-orientation={orientation}
      {...rest}
    />
  );
});

/* ---------- Link ---------- */
export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** `inline` is underlined inside text; `standalone` is underlined on hover. Default `'inline'`. */
  variant?: 'inline' | 'standalone';
  /** Opens in a new tab with safe `rel` and an announcement for screen readers. */
  external?: boolean;
  /** Render a router link (e.g. Next.js `Link`) with these styles. */
  asChild?: boolean;
}

/** Navigates to another page or place. */
export const Link = /* @__PURE__ */ React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { variant = 'inline', external, asChild, className, children, ...rest },
  ref,
) {
  const Comp = asChild ? Slot : 'a';
  return (
    <Comp
      ref={ref}
      className={cx('ui-link', className)}
      data-variant={variant}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      <Slottable>{children}</Slottable>
      {external ? <span className="ui-visually-hidden"> (opens in a new tab)</span> : null}
    </Comp>
  );
});

/* ---------- CopyButton ---------- */
export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children' | 'onCopy'> {
  /** Text written to the clipboard when activated. */
  value: string;
  /** Visible text when idle. Omit (or set `iconOnly`) for a square icon-only button. */
  label?: React.ReactNode;
  /** Visible text shown after copying. Default `'Copied'`. */
  copiedLabel?: React.ReactNode;
  /** Render as a compact square icon-only button. Default `true` when `label` is omitted. */
  iconOnly?: boolean;
  /** Milliseconds before resetting copied state. Default `1600`. */
  timeout?: number;
  /** Called once `value` is copied. */
  onCopy?: (value: string) => void;
}

/** Copies `value` to the clipboard with a visual checkmark swap and polite screen-reader confirmation. */
export const CopyButton = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {
    value,
    label,
    copiedLabel,
    iconOnly,
    timeout = 1600,
    onCopy,
    variant = 'outline',
    tone = 'neutral',
    size = 'sm',
    className,
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const locale = useLocaleOverrides();
  const { copy, copied } = useClipboard({ timeout });

  const isIconOnly = iconOnly ?? label === undefined;
  const idleAria = ariaLabel ?? locale.copy ?? 'Copy to clipboard';
  const doneText = copiedLabel ?? locale.copied ?? 'Copied';
  const icon = copied ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />;

  const handleCopy = async () => {
    if (await copy(value)) onCopy?.(value);
  };

  return (
    <>
      <Button
        ref={ref}
        variant={variant}
        tone={tone}
        size={size}
        aria-label={isIconOnly ? (copied ? String(doneText) : idleAria) : ariaLabel}
        startIcon={isIconOnly ? undefined : icon}
        data-copied={copied || undefined}
        className={cx('ui-copy-button', isIconOnly && 'ui-icon-button', className)}
        onClick={() => void handleCopy()}
        {...rest}
      >
        {isIconOnly ? icon : (copied ? doneText : label)}
      </Button>
      <span role="status" aria-live="polite" className="ui-visually-hidden">
        {copied ? (locale.copied ?? 'Copied to clipboard') : ''}
      </span>
    </>
  );
});
