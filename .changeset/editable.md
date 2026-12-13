---
'@chenho1998/ui': minor
---

Add `Editable`: text that turns into a field when clicked (or focused and Enter pressed), with its text selected. Enter saves, Escape cancels, and focus leaving the field saves (`submitOnBlur={false}` cancels instead); a keyboard save or cancel returns focus to the text. It takes the font around it and renders inline elements, so it can sit inside a heading without moving the text when it opens. Options: `validate` to keep the field open with an error, `multiline` (Shift+Enter for a new line), `controls` for Save and Cancel buttons, `placeholder`, `disabled`, `maxLength`, and controlled `value` and `editing`. New locale strings: `edit`, `save`, `cancel`. The built-in themes restyle the field.
