import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as RadioPrimitive from '@radix-ui/react-radio-group';
import { cx, useControllableState } from '../utils';
import { CheckIcon } from '../icons';
import { useDirection } from '../theme/ThemeProvider';

/** Where the checkbox or radio sits in the card; `none` hides it, leaving the card's border and tint to show state. */
export type ChoiceCardIndicator = 'start' | 'end' | 'none';

interface ChoiceCardContent {
  /** The card's title, and the control's accessible name. */
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Short text at the inline end of the title, such as a price. Screen readers hear it after the title. */
  meta?: React.ReactNode;
  /** A decorative icon or logo before the text. */
  icon?: React.ReactNode;
  /** More non-interactive content under the description, such as a feature list. */
  children?: React.ReactNode;
  /** Where the checkbox or radio sits. Default: the group's, else `'start'`. */
  indicator?: ChoiceCardIndicator;
}

function ChoiceCardBody({ id, label, description, meta, icon, children }: Omit<ChoiceCardContent, 'indicator'> & { id: string }) {
  return (
    <>
      {icon ? (
        <span className="ui-choice-card__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ui-choice-card__body">
        <span className="ui-choice-card__header">
          <span id={`${id}-label`} className="ui-choice-card__label">
            {label}
          </span>
          {meta ? (
            <span id={`${id}-meta`} className="ui-choice-card__meta">
              {meta}
            </span>
          ) : null}
        </span>
        {description ? (
          <span id={`${id}-desc`} className="ui-choice-card__description">
            {description}
          </span>
        ) : null}
        {children ? <span className="ui-choice-card__content">{children}</span> : null}
      </span>
    </>
  );
}

const cardDescribedBy = (id: string, meta: React.ReactNode, description: React.ReactNode) =>
  [meta ? `${id}-meta` : '', description ? `${id}-desc` : ''].filter(Boolean).join(' ') || undefined;

interface GroupFrameProps {
  id: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/** Label, hint and error around a grid of cards, as RadioGroup lays them out. */
function GroupFrame({ id, label, hint, error, required, className, style, children }: GroupFrameProps) {
  return (
    <div className={cx('ui-choice-card-group', className)} style={style} data-invalid={error ? true : undefined}>
      {label ? (
        <span id={`${id}-label`} className="ui-field__label">
          {label}
          {required ? <span className="ui-field__required" aria-hidden="true"> *</span> : null}
        </span>
      ) : null}
      {children}
      {hint ? <p id={`${id}-hint`} className="ui-field__hint">{hint}</p> : null}
      {error ? <p id={`${id}-error`} className="ui-field__error">{error}</p> : null}
    </div>
  );
}

const groupAria = (id: string, label: React.ReactNode, hint: React.ReactNode, error: React.ReactNode) => ({
  'aria-labelledby': label ? `${id}-label` : undefined,
  'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
});

const gridStyle = (columns: number | undefined): React.CSSProperties | undefined =>
  columns ? ({ '--_columns': columns } as React.CSSProperties) : undefined;

/* ---------- CheckboxCard ---------- */

interface CheckboxCardContextValue {
  value: string[];
  toggle: (value: string, on: boolean) => void;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  indicator: ChoiceCardIndicator;
}
const CheckboxCardContext = /* @__PURE__ */ React.createContext<CheckboxCardContextValue | null>(null);

export interface CheckboxCardProps
  extends Omit<React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>, 'children' | 'checked' | 'defaultChecked' | 'onCheckedChange' | 'value'>,
    ChoiceCardContent {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Inside a `CheckboxCardGroup`, the value this card adds to the group's list; also the submitted form value. */
  value?: string;
  invalid?: boolean;
}

/** A large card that is one checkbox: for optional add-ons and settings. Works alone or in a `CheckboxCardGroup`. */
export const CheckboxCard = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, CheckboxCardProps>(function CheckboxCard(
  { label, description, meta, icon, children, indicator, checked: checkedProp, defaultChecked = false, onCheckedChange, value, invalid, disabled, name, id, className, style, ...rest },
  ref,
) {
  const group = React.useContext(CheckboxCardContext);
  const auto = React.useId();
  const cid = id ?? `checkbox-card-${auto}`;
  const [own, setOwn] = useControllableState<boolean>(checkedProp, defaultChecked, onCheckedChange);
  const inGroup = group !== null && value !== undefined;
  const checked = inGroup ? group.value.includes(value) : own;
  return (
    <label htmlFor={cid} className={cx('ui-choice-card', className)} style={style} data-indicator={indicator ?? group?.indicator ?? 'start'}>
      <CheckboxPrimitive.Root
        ref={ref}
        id={cid}
        className="ui-checkbox ui-choice-card__control"
        checked={checked}
        onCheckedChange={(next) => (inGroup ? group.toggle(value, next === true) : setOwn(next === true))}
        disabled={disabled || group?.disabled}
        name={name ?? group?.name}
        value={value}
        aria-labelledby={`${cid}-label`}
        aria-describedby={cardDescribedBy(cid, meta, description)}
        aria-invalid={invalid || group?.invalid || undefined}
        {...rest}
      >
        <CheckboxPrimitive.Indicator className="ui-checkbox__indicator">
          <CheckIcon size={14} strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <ChoiceCardBody id={cid} label={label} description={description} meta={meta} icon={icon}>
        {children}
      </ChoiceCardBody>
    </label>
  );
});

export interface CheckboxCardGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Group label (the group's accessible name). */
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Error under the cards; any value marks every card invalid. */
  error?: React.ReactNode;
  /** Values of the checked cards (controlled). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Form field name for every card. */
  name?: string;
  disabled?: boolean;
  /** Cards per row. Default: as many as fit at `--ui-choice-card-min` (14rem) each. */
  columns?: number;
  indicator?: ChoiceCardIndicator;
}

const NO_VALUES: string[] = [];

/** A grid of `CheckboxCard`s that keeps the list of checked values. */
const CheckboxCardGroupRoot = /* @__PURE__ */ React.forwardRef<HTMLDivElement, CheckboxCardGroupProps>(function CheckboxCardGroup(
  { label, hint, error, value: valueProp, defaultValue = NO_VALUES, onValueChange, name, disabled, columns, indicator = 'start', className, style, children, ...rest },
  ref,
) {
  const id = React.useId();
  const [value, setValue] = useControllableState<string[]>(valueProp, defaultValue, onValueChange);
  const ctx = React.useMemo<CheckboxCardContextValue>(
    () => ({
      value,
      toggle: (v, on) => setValue(on ? (value.includes(v) ? value : [...value, v]) : value.filter((x) => x !== v)),
      name,
      disabled,
      invalid: Boolean(error),
      indicator,
    }),
    [value, setValue, name, disabled, error, indicator],
  );
  return (
    <GroupFrame id={id} label={label} hint={hint} error={error} className={className} style={style}>
      <div
        ref={ref}
        role="group"
        className="ui-choice-card-group__items"
        data-columns={columns ? '' : undefined}
        style={gridStyle(columns)}
        {...groupAria(id, label, hint, error)}
        {...rest}
      >
        <CheckboxCardContext.Provider value={ctx}>{children}</CheckboxCardContext.Provider>
      </div>
    </GroupFrame>
  );
});

export const CheckboxCardGroup = /* @__PURE__ */ Object.assign(CheckboxCardGroupRoot, { Item: CheckboxCard });

/* ---------- RadioCard ---------- */

const RadioCardIndicatorContext = /* @__PURE__ */ React.createContext<ChoiceCardIndicator>('start');

export interface RadioCardProps extends Omit<React.ComponentPropsWithoutRef<typeof RadioPrimitive.Item>, 'children'>, ChoiceCardContent {}

/** One card in a `RadioCardGroup`. */
export const RadioCard = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, RadioCardProps>(function RadioCard(
  { label, description, meta, icon, children, indicator, id, className, style, ...rest },
  ref,
) {
  const groupIndicator = React.useContext(RadioCardIndicatorContext);
  const auto = React.useId();
  const rid = id ?? `radio-card-${auto}`;
  return (
    <label htmlFor={rid} className={cx('ui-choice-card', className)} style={style} data-indicator={indicator ?? groupIndicator}>
      <RadioPrimitive.Item
        ref={ref}
        id={rid}
        className="ui-radio ui-choice-card__control"
        aria-labelledby={`${rid}-label`}
        aria-describedby={cardDescribedBy(rid, meta, description)}
        {...rest}
      >
        <RadioPrimitive.Indicator className="ui-radio__indicator" />
      </RadioPrimitive.Item>
      <ChoiceCardBody id={rid} label={label} description={description} meta={meta} icon={icon}>
        {children}
      </ChoiceCardBody>
    </label>
  );
});

export interface RadioCardGroupProps extends Omit<React.ComponentPropsWithoutRef<typeof RadioPrimitive.Root>, 'dir'> {
  /** Group label (the group's accessible name). */
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Cards per row. Default: as many as fit at `--ui-choice-card-min` (14rem) each. */
  columns?: number;
  indicator?: ChoiceCardIndicator;
}

/** One choice from a few large cards, such as plans. Arrow keys move between cards (reversed in right-to-left text). */
const RadioCardGroupRoot = /* @__PURE__ */ React.forwardRef<HTMLDivElement, RadioCardGroupProps>(function RadioCardGroup(
  { label, hint, error, columns, indicator = 'start', className, style, children, ...rest },
  ref,
) {
  const id = React.useId();
  const dir = useDirection();
  return (
    <GroupFrame id={id} label={label} hint={hint} error={error} required={rest.required} className={className} style={style}>
      <RadioPrimitive.Root
        ref={ref}
        dir={dir}
        className="ui-choice-card-group__items"
        data-columns={columns ? '' : undefined}
        style={gridStyle(columns)}
        aria-invalid={error ? true : undefined}
        {...groupAria(id, label, hint, error)}
        {...rest}
      >
        <RadioCardIndicatorContext.Provider value={indicator}>{children}</RadioCardIndicatorContext.Provider>
      </RadioPrimitive.Root>
    </GroupFrame>
  );
});

export const RadioCardGroup = /* @__PURE__ */ Object.assign(RadioCardGroupRoot, { Item: RadioCard });
