# Screen-reader testing

The unit tests run axe on every component, and the stories are checked by keyboard in a browser. Neither can tell
what a screen reader actually says, whether it says it at the right moment, or whether a gesture on a phone reaches the
component at all. This page is the script for checking that by hand, one component at a time, with the screen readers
people actually use.

It is written for someone who has not used a screen reader much. Each check says what to do and what you should hear.
Wording differs between screen readers ("toggle button" or "button, pressed", "dimmed" or "unavailable"), so a check
passes when the **name, role, state and value** are all spoken, in any order and any wording.

## What to test with

| Screen reader | Platform | Browser | Notes |
|---|---|---|---|
| NVDA (latest) | Windows 11 | Firefox and Chrome | The most used free screen reader. Test in both browse and focus mode (below). |
| JAWS (latest) | Windows 11 | Chrome | The most used paid screen reader, common in workplaces. |
| VoiceOver | macOS (latest) | Safari | Only Safari is well supported on the Mac. |
| VoiceOver | iOS (latest) | Safari | Touch gestures; no keyboard. |
| TalkBack | Android (latest) | Chrome | Touch gestures; no keyboard. |

A full pass is every component with NVDA + Firefox and VoiceOver + Safari on macOS, plus the components marked **(touch)** on iOS
and Android. JAWS and NVDA + Chrome can be a sample: the overlays, forms and every component marked **(high risk)**.

Write down the versions of the screen reader, browser and operating system with your results; behaviour changes
between versions.

## Where to test

Use the live Storybook at <https://chenho1998.github.io/ui-library/>. Find the page named in each section below, then use
**Open canvas in new tab** (the arrow icon at the top right) so the Storybook sidebar is not in the reading order. Keep
the default theme. Then repeat the components marked **(RTL)** with the **Direction** toolbar set to right-to-left (do it
in Storybook first, then open the canvas): in right-to-left, the arrow keys that move sideways swap.

Before each component, reload the page so nothing is left over from the last one.

## The keys you need

| | NVDA | JAWS | VoiceOver (Mac) | VoiceOver (iOS) | TalkBack |
|---|---|---|---|---|---|
| Next / previous item | ↓ / ↑ | ↓ / ↑ | VO+→ / VO+← | Swipe right / left | Swipe right / left |
| Next heading | H | H | VO+Cmd+H | Rotor: Headings, swipe down | Reading controls: Headings, swipe down |
| Next form field | F | F | VO+Cmd+J | Rotor: Form controls | Reading controls: Controls |
| List landmarks | NVDA+F7 | Insert+Ctrl+R | VO+U (rotor) | Rotor: Landmarks | Reading controls: Landmarks |
| Activate | Enter or Space | Enter or Space | VO+Space | Double-tap | Double-tap |
| Next focusable (keyboard) | Tab | Tab | Tab | (none) | (none) |
| Switch browse/focus mode | NVDA+Space | Insert+Z (virtual cursor) or Enter on a field | (not needed) | (not needed) | (not needed) |
| Read current item | NVDA+Tab | Insert+Tab | VO+F3 | (focus it) | (focus it) |
| Stop speech | Ctrl | Ctrl | Ctrl | Two-finger tap | (tap) |

VO is Control+Option, or Caps Lock if you set it up that way. NVDA is Insert (or Caps Lock).

**Browse and focus mode.** NVDA and JAWS read web pages in *browse mode*, where the arrow keys move a reading cursor
and do not reach the page. Typing in a field, or landing on a list box, grid, tree, slider or tab list, switches to
*focus mode*, where keys go to the page. Several checks below ask whether a component works **in browse mode, without
switching by hand**. If it only works after NVDA+Space, write that down: it is a finding, not a pass.

## Recording results

Each check has an ID such as `BTN-2`. Record one row per screen reader and browser pair in the results log at the end of
this page, and list the IDs that failed. For each failure, open an issue that gives the ID, the pair and versions,
what you did, what you heard (word for word if you can), and what the check expected.

Mark a check:

- **Pass**: name, role, state and value all spoken, and nothing wrong spoken.
- **Fail**: something is missing, wrong, said twice, or said when nothing changed; or the action does not work.
- **N/A**: the check does not apply to this pair (for example, Tab on a phone).

## Checks for every component

Run these on every page as well as the specific checks.

- `ALL-1` Everything you can act on is reached by Tab (or a swipe on a phone), in the order it appears on screen.
  Nothing invisible gets focus.
- `ALL-2` Every control says what it is (role), what it is called (name) and, where it has one, its state or value.
- `ALL-3` Icons inside a labelled control are not read on their own ("graphic", "image", file names or "unlabelled").
- `ALL-4` When a field has a hint or an error, it is read after the label when the field gets focus.
- `ALL-5` Nothing is read twice (for example, a visible label plus a hidden one with the same words).
- `ALL-6` Anything that opens on top (menu, dialog, popover, list) moves focus into it, Escape closes it, and focus goes
  back to what opened it, which is then read again.

## Inputs & Actions

### Button (Inputs & Actions → Button)

- `BTN-1` A button reads its text and "button". A disabled one reads as dimmed or unavailable and cannot be pressed.
- `BTN-2` A loading button reads as busy (NVDA and JAWS) or at least still as a button, and pressing it again does
  nothing. The spinner is not read.
- `BTN-3` An icon-only button (IconButton) reads its label, not "button" alone.
- `BTN-4` A Toggle reads "toggle button" (or "button") with "not pressed"; pressing it reads "pressed".
- `BTN-5` CopyButton: pressing it reads "Copied to clipboard" once, without moving focus.
- `BTN-6` SplitButton: the main action and the "More actions" button are separate; the second opens a menu (see
  `MENU-1`).
- `BTN-7` ButtonGroup reads as a group (with its label, when it has one) as you enter it.
- `BTN-8` Link reads its text and "link". An external link also reads "(opens in a new tab)".

### Text & Forms (Inputs & Actions → Text & Forms)

- `FORM-1` TextField and Textarea read the label, "edit" (or "text field"), "required" when required, and the hint.
- `FORM-2` With an error shown, focusing the field reads "invalid" (or "invalid entry") and the error text.
- `FORM-3` With a character limit, typing reads the count ("12 of 280 characters") without cutting off the echo of
  what you typed. Note if it is read on every keystroke.
- `FORM-4` Checkbox reads "checked" or "not checked"; an indeterminate one reads "half checked" or "mixed".
- `FORM-5` RadioGroup reads the group label, then "radio button, 2 of 3" and checked state. Arrow keys move and
  select. **(RTL)**: left and right swap.
- `FORM-6` Switch reads "switch" (or "toggle button") with "on" or "off".
- `FORM-7` Select reads the label, "combo box" or "pop-up button", and the chosen value. Opening it reads the list and
  the highlighted option; choosing one closes it and reads the new value.
- `FORM-8` Slider reads "slider" and the value (or its text, such as "40%"); arrow keys change it and each change is
  read. **(RTL)**. **(touch)**: swipe up or down on it changes the value.
- `FORM-9` NumberField reads "spin button" and the value; up and down arrows change it; the "Increase" and "Decrease"
  buttons are named.
- `FORM-10` PasswordField: the eye button reads "Show password" and then "Hide password". The strength label is read
  as it changes, once, after you stop typing.
- `FORM-11` Fieldset reads its legend when you enter the group.
- `FORM-12` **(high risk)** Combobox: reads the label, "combo box", "collapsed". Typing reads how many results
  ("3 results"), and "No results" when there are none. Down arrow moves into the options, each read with its
  position; Enter chooses and the field reads the value. In multi-select, each chosen value has a "Remove …" button
  and "Clear selection" clears them. Check in NVDA browse mode: typing must switch to focus mode on its own.

### Form (Inputs & Actions → Form)

- `FRM-1` Submitting with errors moves focus to the first field with an error and reads its label, "invalid" and the
  error.
- `FRM-2` While the form submits, it is not read as finished; when it is done, the success message (if the story
  shows one) is read.

### TagInput (Inputs & Actions → TagInput)

- `TAG-1` The field reads its label. Typing a tag and pressing Enter adds it; the new tag is in the list and reachable.
- `TAG-2` Each tag has a "Remove …" button that names the tag. Removing one leaves focus somewhere sensible (the next
  tag or the field) and that is read.

### ColorPicker (Inputs & Actions → ColorPicker)

- `CLR-1` The trigger reads "Choose colour" and the current colour.
- `CLR-2` In the open panel: the hue slider reads "Hue" and a value; the hex field reads "Hex colour"; each swatch reads
  its colour name or value and "pressed" for the current one. Escape closes and returns to the trigger.

### Date & Time Pickers (Inputs & Actions → Date & Time Pickers)

- `DATE-1` DatePicker: the date button reads "Choose date" (and the chosen date when there is one).
- `DATE-2` **(high risk)** In the calendar (also shown alone as Calendar), the month and year are read when the calendar opens and whenever the month
  changes. Arrow keys move by day and week, each read as a full date; today and the selected day say so. Enter picks
  and closes. **(RTL)**: left and right swap.
- `DATE-3` "Previous month" and "Next month" buttons are named.
- `DATE-4` TimePicker: the hour and minute lists read their name and the selected value.
- `DATE-5` DateRangePicker: after picking the start, the hint asking for the end date is read.

### FileUpload (Inputs & Actions → FileUpload)

- `FILE-1` The "browse" button is reachable and opens the file chooser; the drop area text is read once.
- `FILE-2` Each added file is listed with a "Remove …" button that names the file; errors (wrong type, too big) are
  read.

### PinInput (Inputs & Actions → PinInput)

- `PIN-1` Each box reads the label and "Digit 1 of 4" (the count matches the boxes). Typing moves to the next box; Backspace goes back. Pasting a
  whole code fills every box.

### Rating (Inputs & Actions → Rating)

- `RATE-1` An editable rating reads the group label, then each star as "3 of 5 stars", radio button, checked state.
  Arrow keys change it. **(RTL)**. **(touch)**: each star can be chosen with a double-tap.
- `RATE-2` A read-only rating is one image named like "4 of 5 stars".

### CheckboxCard & RadioCard (Inputs & Actions → CheckboxCard & RadioCard)

- `CARD-1` Each card reads its title as the name, "checkbox" or "radio button", the checked state, and then its meta and
  description, once.
- `CARD-2` The group (CheckboxCardGroup, RadioCardGroup) reads its label when you enter it. A RadioCard group moves and selects with the arrow keys.
  **(RTL)**. **(touch)**: double-tap on a card checks it.
- `CARD-3` With an error, the cards read "invalid" and the error.

### Editable (Inputs & Actions → Editable)

- `EDIT-1` The heading's text reads as a button named "Project name Q3 launch plan", with the hint "Edit".
- `EDIT-2` Pressing it opens a field named "Project name" with the text selected (read as selected).
- `EDIT-3` Enter saves and focus returns to the button, which reads the new text. Escape cancels and reads the old text.
- `EDIT-4` Clearing the name and pressing Enter reads "invalid" and "A name is required.", and the field stays open.
- `EDIT-5` **(touch)** Double-tap opens it, the on-screen keyboard appears, and the Save and Cancel buttons of the
  summary work.

### SegmentedControl and ToggleGroup (Inputs & Actions → SegmentedControl)

- `SEG-1` The group reads its label; each option reads as a button (or radio button) with its pressed or checked
  state. Arrow keys move between options. **(RTL)**. In a ToggleGroup, more than one can be pressed.

## Data Display

### DataTable (Data Display → DataTable)

- `DT-1` The table reads its caption, the number of rows and columns, and each header as you move into a column (NVDA
  and JAWS: Ctrl+Alt+arrows; VoiceOver: VO+arrows inside the table).
- `DT-2` A sortable header reads as a button with "sorted ascending" or "descending"; pressing it changes the order and
  the new state is read.
- `DT-3` The search field reads "Filter rows…"; after typing, the table has fewer rows (DT-1 count changes).
- `DT-4` Row checkboxes read "Select Aisha Rahman" (the row's name); "Select all rows" reads checked, not checked or
  mixed. Selecting rows reads "2 selected" from the bar that appears.
- `DT-5` The "Columns" menu lists the columns with checked states; hiding one removes it from the table.
- `DT-6` **(high risk)** A resize handle reads "Resize Name column", "separator" and a value; arrow keys change the
  width. Check in NVDA browse mode whether the arrows reach it without NVDA+Space.
- `DT-7` The expand button reads "Details for …", "collapsed" or "expanded"; the details are read next.
- `DT-8` Virtualised (10,000 rows): the table reports 10,001 rows (with the header), and moving down reads row
  numbers that match. Rows load as you go; nothing is read as empty.

### SortableList (Data Display → SortableList)

- `SORT-1` Each handle reads "Reorder Review onboarding designs" (the item's title), "toggle button", "not pressed",
  and the instructions "Press Space to pick up…".
- `SORT-2` On the second item, Space picks up: "Picked up Review onboarding designs. Position 2 of 5." Down arrow:
  "Review onboarding designs, position 3 of 5." Space drops: "Dropped … at position 3 of 5." Escape instead:
  "Cancelled. … is back at position 2 of 5." Each is read once, straight away, and the list order matches.
- `SORT-3` **(high risk)** In NVDA and JAWS **browse mode**, without NVDA+Space first: does Space pick up, and do the
  arrows move the item or the reading cursor? The handle reacts to key presses, not clicks, so a screen reader that
  activates it with a click may do nothing. Record exactly what happens.
- `SORT-4` **(high risk, touch)** On iOS and Android: can an item be moved at all (double-tap, double-tap and hold)?
  If not, record it; a "Move up / Move down" alternative is the likely fix.

### Charts (Data Display → Charts, LineChart, BarChart, SegmentedBar)

- `CHART-1` Sparkline reads as an image named by its label. ProgressCircle reads "progress bar" and its value text.
  BarList reads as a list, each item with its name and value.
- `CHART-2` LineChart (and its area variant, AreaChart) and BarChart: Tab reaches the chart, which reads its title and "Use the arrow keys to read the
  values." Arrow keys read one point at a time ("Mar: Revenue 42k, Costs 30k"). **(RTL)**.
- `CHART-3` **(high risk)** Check CHART-2 in NVDA browse mode: do the arrows reach the chart without NVDA+Space?
- `CHART-4` The "Table" button shows a table with the same numbers, caption first. **(touch)**: the table is the way to
  read the values on a phone; check it is reachable and complete.
- `CHART-5` SegmentedBar reads its label and each segment with its amount and share; the legend is not read twice.

### CodeBlock (Data Display → CodeBlock)

- `CODE-1` The title is read, the code can be read line by line, and the copy button reads "Copy to clipboard" and then
  "Copied".

### Carousel (Data Display → Carousel)

- `CAR-1` The carousel reads as "carousel" with its label; each slide reads as "slide" and "1 of 5".
- `CAR-2` "Previous slide" and "Next slide" change the slide and the new slide is read. The dot buttons read their slide
  and which one is current.
- `CAR-3` While it plays by itself, slide changes are **not** read; "Pause slides" stops it and reads "pressed" (or
  the label changes to "Play slides").
- `CAR-4` **(touch)** Swiping with three fingers (iOS) or using the buttons moves between slides.

### Image (Data Display → Image)

- `IMG-1` Each picture reads as "image" with its description (alt text).
- `IMG-2` A picture that failed to load still reads as an image with the same description, not as a broken file name.
- `IMG-3` Decorative pictures (empty alt) and loading skeletons are not read.

### Tables & Cards (Data Display → Tables & Cards)

- `TBL-1` Table: as DT-1 and DT-2.
- `TBL-2` A clickable card reads as one link or button with a sensible name, not every line inside it separately as
  links.
- `TBL-3` Avatar reads the person's name, with the status when shown ("Aisha Rahman (Online)"). The initials are not
  read. AvatarGroup reads how many more there are.
- `TBL-4` Badges and tags read their text; a removable tag has a "Remove …" button.
- `TBL-5` Accordion: each header is a button with "collapsed" or "expanded"; opening one reads that.
- `TBL-6` EmptyState reads its title as a heading, then the description and action.
- `TBL-7` Blockquote reads as a quote (VoiceOver and JAWS say so), followed by its author.

### DescriptionList, Stat, Timeline (Data Display)

- `DL-1` Each term and its value are read together, in order. VoiceOver may say "description list".
- `STAT-1` A stat reads its label, value and change; the change says up or down in words, not only by colour or arrow.
- `TL-1` A timeline reads as a list with the number of items; each item's time and text are read together.

### TreeView (Data Display → TreeView)

- `TREE-1` Reads "tree", then each item as "tree item" with its level, "expanded" or "collapsed", and its position
  ("2 of 4").
- `TREE-2` Up and down move; right opens or moves into a folder; left closes or moves to the parent; Home and End jump;
  `*` opens all siblings; Enter selects and "selected" is read. **(RTL)**: right and left swap.

## Feedback

### Banner (Feedback → Banner)

- `BAN-1` A banner with a label reads as a region (landmark) with that label. A live banner is read when it appears:
  danger ones straight away, others after the current speech.
- `BAN-2` The dismiss button reads "Dismiss"; after dismissing, focus moves somewhere sensible and that is read.

### Alerts & Toasts (Feedback → Alerts & Toasts)

- `ALRT-1` A live Alert is read as soon as it appears; a static one is read in order with the page.
- `TOAST-1` A toast (shown by the Toaster) is read once when it appears, without moving focus. Danger toasts interrupt; others wait.
- `TOAST-2` F8 moves focus to the toasts, which read as "Notifications". Each toast's action and "Dismiss" buttons are
  reachable before it disappears (hovering or focusing a toast keeps it open).
- `PROG-1` Progress reads "progress bar" and its value; Meter reads "meter" (or "level indicator") and its value text.
- `PROG-2` Skeletons are not read. A Spinner with a label reads that label ("Loading").

## Navigation & Layout

### Resizable (Navigation & Layout → Resizable)

- `RES-1` Each handle reads "Resize panel", "separator" and a value; arrow keys resize. **(RTL)**.
- `RES-2` **(high risk)** Check RES-1 in NVDA browse mode, as DT-6.

### Sidebar (Navigation & Layout → Sidebar)

- `SIDE-1` The sidebar reads as a navigation landmark. The current page reads "current page". The collapse button reads
  "Collapse sidebar" or "Expand sidebar". When collapsed, every icon still reads its page name.
- `SIDE-2` A section with sub-items is a button with "collapsed" or "expanded".

### Stepper (Navigation & Layout → Stepper)

- `STEP-1` Reads as a list; each step reads its name and ", completed", ", current step" or ", not started".

### Menus (Navigation & Layout → Menus)

- `MENU-2` ContextMenu: Shift+F10 (or the context-menu key) opens it on the focused element; then as MENU-1.
  **(touch)**: a long press opens it, or record that it cannot be opened.
- `MENU-3` Menubar reads "menu bar"; left and right move between menus (**RTL**: swapped), down opens one, and its items
  behave as MENU-1.

### NavigationMenu (Navigation & Layout → NavigationMenu)

- `NAV-1` Reads as navigation; each trigger is a button with "collapsed" or "expanded"; the panel's links are reachable
  next; Escape closes and returns to the trigger.

### Tabs & Pagination (Navigation & Layout → Tabs & Pagination)

- `TABS-1` Tabs read "tab list", then each tab with "selected" and "1 of 3"; arrow keys move between tabs
  (**RTL**: swapped) and the panel that follows belongs to the selected tab.
- `CRUMB-1` Breadcrumbs read as a navigation landmark named "Breadcrumb"; the last item reads "current page".
- `PAGE-1` Pagination reads as navigation named "Pagination"; the current page reads "Page 3" and "current page";
  "Previous page" and "Next page" read as unavailable at the ends. In the compact layout, "Page 3 of 10" is read when it
  changes.

### Collapsible and AspectRatio (Navigation & Layout)

- `COLL-1` Collapsible: the header is a button with "collapsed" or "expanded".
- `ASPECT-1` AspectRatio adds nothing of its own; the picture or video inside reads as usual.

The layout primitives (Box, Stack, Grid, Container) add nothing for screen readers. Divider reads as "separator" only
where a screen reader announces separators; VisuallyHidden text is read but not seen.

## Overlays & Utilities

### CommandPalette (Overlays & Utilities → CommandPalette)

- `CMD-1` **(high risk)** Opening it moves focus to the search field ("Type a command or search…"). Typing filters the
  list; down arrow reads each command (and its group); Enter runs it and closes; "No results" is read when nothing
  matches; Escape closes and returns focus.

### Dialogs & Drawers (Overlays & Utilities → Dialogs & Drawers)

- `DLG-1` Dialog and Drawer read "dialog" and their title, then the description. Tab stays inside until it closes;
  Escape closes; focus goes back to the button that opened it. **(touch)**: swiping cannot reach the page behind it.
- `DLG-2` AlertDialog reads "alert dialog", the title and the message, and focus starts on Cancel. Clicking outside
  does not close it.
- `POP-1` Popover: focus moves into it; Escape closes and returns focus.
- `TIP-1` Tooltip text is read as the description of its trigger when the trigger gets focus. It does not hold
  anything you need to act on.
- `MENU-1` DropdownMenu: the trigger reads "menu button" (or "pop-up button") with "collapsed"; opening reads "menu"
  and the first item. Arrow keys move; checkbox and radio items read their state; submenus open with the right arrow
  (left in **RTL**). Escape returns to the trigger. **(touch)**: double-tap opens it and each item can be chosen.

### HoverCard (Overlays & Utilities → HoverCard)

- `HOVER-1` It opens on hover and on focus, but screen readers may not read its content. Check that the link it
  belongs to makes sense without it, and record what you hear.

### Kbd & ScrollArea (Overlays & Utilities → Kbd & ScrollArea)

- `KBD-1` Kbd reads the key names; note how symbols such as ⌘ are read (some screen readers say "place of interest
  sign").
- `SCROLL-1` A ScrollArea with a label reads as a region with that label and scrolls with the arrow keys once Tab
  reaches it.

Hooks (Overlays & Utilities → Hooks) render nothing of their own and need no checks.

## Examples (App Shell, Settings Page, Authentication, Pricing & Billing)

- `EX-1` The page lists sensible landmarks (banner, navigation, main) with no unnamed duplicates.
- `EX-2` Headings go in order (one level 1, no jumps from 2 to 4); jumping by heading gives a useful outline.
- `EX-3` The sign-in form (Authentication) passes FORM-1, FORM-2, FORM-10 and FRM-1; a failed sign-in reads its error.

## Results log

Copy a row for each pass. In "Failed", list the IDs and link the issues.

| Date | Tester | Screen reader + version | Browser + version | OS + version | Components covered | Failed | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
