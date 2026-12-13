import * as React from 'react';
import { cx } from '../utils';

// Any object type, including interfaces (which have no index signature).
type Values = object;
type Loose = Record<string, unknown>;
type Message = React.ReactNode;
type MaybePromise<T> = T | Promise<T>;

/** Errors by field name; a field without a message (or with `null`/`undefined`/`''`/`false`) is valid. */
export type FormErrors<V extends Values> = Partial<Record<keyof V & string, Message>>;

/** One rule per field: return an error message, or nothing when the value is valid. Can be async. */
export type FieldRules<V extends Values> = { [K in keyof V & string]?: (value: V[K], values: V) => MaybePromise<Message | undefined> };

export interface UseFormOptions<V extends Values> {
  initialValues: V;
  /**
   * Per-field rules (`{ email: (v) => !v && 'Enter your email' }`), or one function that checks all values and returns
   * errors by field name, e.g. to adapt a schema library.
   */
  validate?: FieldRules<V> | ((values: V) => MaybePromise<FormErrors<V>>);
  /**
   * When a field is first checked: `'blur'` (default) when the user leaves it, `'change'` on every change, or
   * `'submit'` only on submit. After that, a field with an error is re-checked on every change so the error clears as
   * soon as it is fixed.
   */
  validateOn?: 'blur' | 'change' | 'submit';
}

export interface InputProps<T> {
  name: string;
  value: T;
  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: () => void;
  error: Message;
}
export interface CheckboxInputProps {
  name: string;
  checked: boolean;
  onCheckedChange: (checked: boolean | 'indeterminate') => void;
  onBlur: () => void;
  error: Message;
}
export interface ValueInputProps<T> {
  value: T;
  onValueChange: (value: T) => void;
  error: Message;
}

export interface UseFormReturn<V extends Values> {
  values: V;
  errors: FormErrors<V>;
  /** Fields the user has left or changed. */
  touched: Partial<Record<keyof V & string, boolean>>;
  /** Whether any value differs from the initial values. */
  isDirty: boolean;
  /** True while the submit handler's promise is pending. */
  isSubmitting: boolean;
  /** How many times the form was submitted, valid or not. */
  submitCount: number;
  setValue: <K extends keyof V & string>(name: K, value: V[K]) => void;
  setValues: (values: Partial<V>) => void;
  /** Set or clear one error, e.g. from a server response. */
  setError: (name: keyof V & string, message: Message) => void;
  setErrors: (errors: FormErrors<V>) => void;
  /** Back to the initial values (or new ones), with no errors. */
  reset: (values?: V) => void;
  /** Checks every field; resolves `true` when the form is valid. */
  validate: () => Promise<boolean>;
  /** Checks one field; resolves `true` when it is valid. */
  validateField: (name: keyof V & string) => Promise<boolean>;
  /**
   * Props for a field. Text inputs (TextField, Textarea, PasswordField): `getInputProps('email')`.
   * Checkbox and Switch: `getInputProps('terms', { type: 'checkbox' })`.
   * Value pickers (Select, Combobox, RadioGroup, NumberField, DatePicker, TagInput, Slider…): `{ type: 'value' }`.
   */
  getInputProps: {
    <K extends keyof V & string>(name: K, options: { type: 'checkbox' }): CheckboxInputProps;
    <K extends keyof V & string>(name: K, options: { type: 'value' }): ValueInputProps<V[K]>;
    <K extends keyof V & string>(name: K, options?: { type?: 'input' }): InputProps<V[K]>;
  };
  /**
   * Wraps a submit handler: prevents the browser submit, checks every field, and calls `handler` only when the form is
   * valid (`onInvalid` otherwise). `<form onSubmit={form.onSubmit(save)}>`.
   */
  onSubmit: (
    handler: (values: V) => MaybePromise<void>,
    onInvalid?: (errors: FormErrors<V>) => void,
  ) => (event?: React.FormEvent) => Promise<void>;
}

const isError = (m: Message) => m !== undefined && m !== null && m !== false && m !== '';
const clean = <V extends Values>(errors: FormErrors<V>) =>
  Object.fromEntries(Object.entries(errors).filter(([, m]) => isError(m as Message))) as FormErrors<V>;

/** Form state, validation and submit handling for the library's fields. Pair it with `<Form>`. */
export function useForm<V extends Values>({ initialValues, validate, validateOn = 'blur' }: UseFormOptions<V>): UseFormReturn<V> {
  const [initial, setInitial] = React.useState<V>(initialValues);
  const [values, setValuesState] = React.useState<V>(initialValues);
  const [errors, setErrorsState] = React.useState<FormErrors<V>>({});
  const [touched, setTouched] = React.useState<Partial<Record<keyof V & string, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitCount, setSubmitCount] = React.useState(0);

  // Latest state for async callbacks, and a version per field so a slow async check can't overwrite a newer one.
  const latest = React.useRef({ values, errors, submitCount });
  React.useLayoutEffect(() => {
    latest.current = { values, errors, submitCount };
  });
  const versions = React.useRef<Record<string, number>>({});
  const rules = React.useRef(validate);
  React.useLayoutEffect(() => {
    rules.current = validate;
  });

  const runAll = React.useCallback(async (vals: V): Promise<FormErrors<V>> => {
    const v = rules.current;
    if (!v) return {};
    if (typeof v === 'function') return clean(await v(vals));
    const entries = await Promise.all(
      Object.entries(v).map(async ([name, rule]) => [name, rule ? await (rule as (value: unknown, values: V) => MaybePromise<Message>)((vals as Loose)[name], vals) : undefined] as const),
    );
    return clean(Object.fromEntries(entries) as FormErrors<V>);
  }, []);

  // Checks one field. With a whole-form validate function, fields that already show an error are re-checked too, so a
  // cross-field error ("Passwords do not match") clears when the other field is fixed, without flagging untouched fields.
  const validateField = React.useCallback(
    async (name: keyof V & string, vals: V = latest.current.values) => {
      const version = (versions.current[name] ?? 0) + 1;
      versions.current[name] = version;
      const v = rules.current;
      let message: Message;
      let all: FormErrors<V> | null = null;
      if (typeof v === 'function') {
        all = clean(await v(vals));
        message = all[name];
      } else {
        const rule = v?.[name];
        message = rule ? await rule(vals[name], vals) : undefined;
      }
      if (versions.current[name] !== version) return !isError(latest.current.errors[name]);
      setErrorsState((prev) => {
        const next = { ...prev };
        if (isError(message)) next[name] = message;
        else delete next[name];
        if (all) {
          for (const key of Object.keys(prev) as Array<keyof V & string>) {
            if (key === name) continue;
            if (isError(all[key])) next[key] = all[key];
            else delete next[key];
          }
        }
        return next;
      });
      return !isError(message);
    },
    [],
  );

  const setValue = React.useCallback(
    <K extends keyof V & string>(name: K, value: V[K]) => {
      const vals = { ...latest.current.values, [name]: value };
      latest.current = { ...latest.current, values: vals };
      setValuesState(vals);
      const hasError = isError(latest.current.errors[name]);
      if (validateOn === 'change' || hasError) void validateField(name, vals);
    },
    [validateOn, validateField],
  );

  const setValues = React.useCallback((partial: Partial<V>) => {
    const vals = { ...latest.current.values, ...partial };
    latest.current = { ...latest.current, values: vals };
    setValuesState(vals);
  }, []);

  const touch = React.useCallback((name: keyof V & string) => {
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }, []);

  const handleBlur = React.useCallback(
    (name: keyof V & string) => {
      touch(name);
      if (validateOn === 'blur') void validateField(name);
    },
    [touch, validateOn, validateField],
  );

  const validateAll = React.useCallback(async () => {
    const next = await runAll(latest.current.values);
    setErrorsState(next);
    return Object.keys(next).length === 0;
  }, [runAll]);

  const getInputProps = React.useCallback(
    (name: keyof V & string, options?: { type?: 'input' | 'checkbox' | 'value' }) => {
      const type = options?.type ?? 'input';
      const error = errors[name];
      if (type === 'checkbox') {
        return {
          name,
          checked: Boolean(values[name]),
          onCheckedChange: (checked: boolean | 'indeterminate') => {
            touch(name);
            setValue(name, (checked === true) as V[typeof name]);
          },
          onBlur: () => handleBlur(name),
          error,
        };
      }
      if (type === 'value') {
        return {
          value: values[name],
          onValueChange: (value: V[typeof name]) => {
            touch(name);
            setValue(name, value);
            // A pick is a deliberate action: check it now rather than waiting for a blur that may never come.
            if (validateOn === 'blur') void validateField(name, { ...latest.current.values, [name]: value });
          },
          error,
        };
      }
      return {
        name,
        value: values[name],
        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(name, event.target.value as V[typeof name]),
        onBlur: () => handleBlur(name),
        error,
      };
    },
    [values, errors, touch, setValue, handleBlur, validateOn, validateField],
  ) as UseFormReturn<V>['getInputProps'];

  const onSubmit = React.useCallback<UseFormReturn<V>['onSubmit']>(
    (handler, onInvalid) => async (event) => {
      event?.preventDefault();
      setSubmitCount((n) => n + 1);
      setTouched(Object.fromEntries(Object.keys(latest.current.values).map((k) => [k, true])) as Partial<Record<keyof V & string, boolean>>);
      const next = await runAll(latest.current.values);
      setErrorsState(next);
      if (Object.keys(next).length > 0) {
        onInvalid?.(next);
        return;
      }
      setIsSubmitting(true);
      try {
        await handler(latest.current.values);
      } finally {
        setIsSubmitting(false);
      }
    },
    [runAll],
  );

  const reset = React.useCallback((next?: V) => {
    const vals = next ?? initial;
    if (next) setInitial(next);
    versions.current = {};
    latest.current = { values: vals, errors: {}, submitCount: 0 };
    setValuesState(vals);
    setErrorsState({});
    setTouched({});
    setSubmitCount(0);
  }, [initial]);

  const setError = React.useCallback((name: keyof V & string, message: Message) => {
    setErrorsState((prev) => {
      const next = { ...prev };
      if (isError(message)) next[name] = message;
      else delete next[name];
      return next;
    });
  }, []);
  const setErrors = React.useCallback((next: FormErrors<V>) => setErrorsState(clean(next)), []);

  const isDirty = Object.keys(values).some((k) => !Object.is((values as Loose)[k], (initial as Loose)[k]));

  return {
    values, errors, touched, isDirty, isSubmitting, submitCount,
    setValue, setValues, setError, setErrors, reset,
    validate: validateAll,
    validateField: (name) => validateField(name),
    getInputProps, onSubmit,
  };
}

const FOCUSABLE = 'input:not([type="hidden"]), textarea, select, button, [tabindex]:not([tabindex="-1"])';

export interface FormProps<V extends Values> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onInvalid'> {
  /** The state from `useForm`. */
  form: UseFormReturn<V>;
  /** Called with the values once every field is valid. May return a promise; `form.isSubmitting` is true meanwhile. */
  onSubmit: (values: V) => MaybePromise<void>;
  /** Called with the errors when a submit finds invalid fields. */
  onInvalid?: (errors: FormErrors<V>) => void;
}

/**
 * A `<form>` wired to `useForm`: turns off the browser's own validation bubbles, validates on submit, and moves focus
 * to the first invalid field so keyboard and screen-reader users land on the problem. `aria-busy` while submitting.
 */
export function Form<V extends Values>({ form, onSubmit, onInvalid, className, children, ...rest }: FormProps<V>) {
  const ref = React.useRef<HTMLFormElement>(null);
  const [focusRequest, setFocusRequest] = React.useState(0);

  React.useEffect(() => {
    if (!focusRequest) return;
    const invalid = ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (!invalid) return;
    const target = invalid.matches(FOCUSABLE) ? invalid : invalid.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  }, [focusRequest]);

  return (
    <form
      ref={ref}
      noValidate
      className={cx('ui-form', className)}
      aria-busy={form.isSubmitting || undefined}
      onSubmit={form.onSubmit(onSubmit, (errors) => {
        onInvalid?.(errors);
        setFocusRequest((n) => n + 1);
      })}
      {...rest}
    >
      {children}
    </form>
  );
}
