---
'@chenho1998/ui': minor
---

Forms: `useForm` and `Form`.

- `useForm({ initialValues, validate, validateOn })` keeps values, errors, touched and dirty state. Rules are per field
  (`{ email: (v) => !v && 'Enter your email' }`, sync or async, with access to all values) or one function for the whole
  form, e.g. to plug in a schema library. Fields are checked when the user leaves them (or on every change, or only on
  submit), and an error clears as soon as it is fixed. Slow async checks never overwrite newer ones.
- Wire fields with `form.getInputProps(name)` for text inputs, `{ type: 'checkbox' }` for Checkbox and Switch, and
  `{ type: 'value' }` for Select, Combobox, RadioGroup, NumberField, DatePicker and other pickers.
- `<Form form={form} onSubmit={save}>` turns off the browser's validation bubbles, validates on submit, moves focus to
  the first invalid field, and sets `aria-busy` while an async `onSubmit` runs. Use `form.setError` for server errors.
- `Checkbox` and `Switch` take an `error` message, shown under the label and linked with `aria-describedby`.
