import * as React from 'react';
import { cx, useControllableState } from '../utils';
import { CheckIcon, EditIcon, XIcon } from '../icons';
import { useLocaleOverrides } from '../theme/ThemeProvider';

export interface EditableProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onChange' | 'defaultValue'> {
  /** What the text is, e.g. "Project name": the edit field's name, and read before the value on the preview. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the new text when an edit is saved and changed it. */
  onValueChange?: (value: string) => void;
  /** Called when an edit is cancelled. */
  onCancel?: () => void;
  /** Whether the field is open (controlled). */
  editing?: boolean;
  defaultEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** Shown, dimmed, when there is no text. */
  placeholder?: string;
  /** A textarea: Enter saves, Shift+Enter starts a new line. */
  multiline?: boolean;
  /** Save when focus leaves the field (default); `false` cancels instead. */
  submitOnBlur?: boolean;
  /** Return a message to keep the field open and show it as an error. */
  validate?: (value: string) => React.ReactNode;
  /** Show Save and Cancel buttons beside the field. */
  controls?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

/**
 * Text that turns into a field when clicked. Enter saves, Escape cancels, and focus leaving the field saves. It takes
 * the font of its surroundings, so it can sit inside a heading.
 */
export const Editable = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, EditableProps>(function Editable(
  {
    label, value: valueProp, defaultValue = '', onValueChange, onCancel, editing: editingProp, defaultEditing = false, onEditingChange,
    placeholder, multiline = false, submitOnBlur = true, validate, controls = false, disabled = false, maxLength, className, ...rest
  },
  ref,
) {
  const locale = useLocaleOverrides();
  const id = React.useId();
  const [value, setValue] = useControllableState<string>(valueProp, defaultValue, onValueChange);
  const [editing, setEditing] = useControllableState<boolean>(editingProp, defaultEditing, onEditingChange);
  const [draft, setDraft] = React.useState(value);
  const [error, setError] = React.useState<React.ReactNode>(null);
  const fieldRef = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const previewRef = React.useRef<HTMLButtonElement>(null);
  const controlsRef = React.useRef<HTMLSpanElement>(null);
  const refocusPreview = React.useRef(false);
  const mounted = React.useRef(false);

  // Each edit starts from the saved text, however it was opened.
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (editing !== wasEditing) {
    setWasEditing(editing);
    if (editing) {
      setDraft(value);
      setError(null);
    }
  }

  // Opening an edit focuses the field with its text selected; closing one from the keyboard returns to the preview.
  React.useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (editing) {
      fieldRef.current?.focus();
      fieldRef.current?.select();
    } else if (refocusPreview.current) {
      refocusPreview.current = false;
      previewRef.current?.focus();
    }
  }, [editing]);

  const save = (refocus: boolean) => {
    const message = validate?.(draft);
    if (message) {
      setError(message);
      return;
    }
    refocusPreview.current = refocus;
    if (draft !== value) setValue(draft);
    setEditing(false);
  };
  const cancel = (refocus: boolean) => {
    refocusPreview.current = refocus;
    setEditing(false);
    onCancel?.();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancel(true);
    } else if (event.key === 'Enter' && !(multiline && event.shiftKey) && !event.nativeEvent.isComposing) {
      event.preventDefault();
      save(true);
    }
  };
  const onBlur = (event: React.FocusEvent) => {
    if (controlsRef.current?.contains(event.relatedTarget as Node | null)) return;
    if (submitOnBlur) save(false);
    else cancel(false);
  };

  // Pressing Save or Cancel must not blur the field first: that would save before Cancel could run.
  const keepFocus = (event: React.MouseEvent) => event.preventDefault();

  const fieldProps = {
    ref: fieldRef,
    className: 'ui-editable__input',
    value: draft,
    placeholder,
    maxLength,
    'aria-label': label,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft(event.target.value);
      if (error) setError(null);
    },
    onKeyDown,
    onBlur,
  };

  return (
    <span ref={ref} className={cx('ui-editable', className)} data-editing={editing || undefined} data-multiline={multiline || undefined} {...rest}>
      {editing ? (
        <>
          <span className="ui-editable__field">
            {multiline ? <textarea rows={2} {...fieldProps} /> : <input type="text" {...fieldProps} />}
            {controls ? (
              <span ref={controlsRef} className="ui-editable__controls">
                <button type="button" className="ui-editable__control" aria-label={locale.save ?? 'Save'} onMouseDown={keepFocus} onClick={() => save(true)}>
                  <CheckIcon size="sm" />
                </button>
                <button type="button" className="ui-editable__control" aria-label={locale.cancel ?? 'Cancel'} onMouseDown={keepFocus} onClick={() => cancel(true)}>
                  <XIcon size="sm" />
                </button>
              </span>
            ) : null}
          </span>
          {error ? (
            <span id={`${id}-error`} className="ui-field__error ui-editable__error">
              {error}
            </span>
          ) : null}
        </>
      ) : (
        <button
          ref={previewRef}
          type="button"
          className="ui-editable__preview"
          data-empty={value ? undefined : ''}
          disabled={disabled}
          aria-labelledby={`${id}-label ${id}-text`}
          aria-describedby={`${id}-hint`}
          onClick={() => setEditing(true)}
        >
          <span id={`${id}-text`} className="ui-editable__text">
            {value || placeholder}
          </span>
          <EditIcon size="sm" className="ui-editable__icon" />
        </button>
      )}
      <span id={`${id}-label`} hidden>
        {label}
      </span>
      <span id={`${id}-hint`} hidden>
        {locale.edit ?? 'Edit'}
      </span>
    </span>
  );
});
