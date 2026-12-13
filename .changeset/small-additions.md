---
'@chenho1998/ui': minor
'@chenho1998/icons': minor
---

New small building blocks:

- `Toggle`: a button that stays pressed (`aria-pressed`), in ghost or outline style, with an icon-only option.
- `AspectRatio`: keeps images, video and iframes at a fixed ratio.
- Hooks: `useDisclosure` (open/closed state that plugs into `Dialog`'s `open`/`onOpenChange`), `useMediaQuery`,
  `useClipboard` and `useDebouncedValue`.
- 12 new icons: `ArrowLeftIcon`, `ArrowRightIcon`, `DownloadIcon`, `MailIcon`, `LockIcon`, `UserIcon`, `LogOutIcon`,
  `LinkIcon`, `HeartIcon`, `GripVerticalIcon`, `ImageIcon` and `GlobeIcon` (52 in all). The icons README explains how
  to use another icon set at the library's sizes.

`CopyButton` now uses `useClipboard`: it shows "Copied" and calls `onCopy` only once the clipboard accepted the text,
instead of always.
