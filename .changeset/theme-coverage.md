---
'@chenho1998/ui': patch
---

Built-in themes now restyle every component. PinInput, SegmentedControl, ToggleGroup, Menubar, Collapsible, card
Fieldsets, Kbd, the FileUpload drop zone, Sidebar edges and Stepper markers used to keep the default look under
`editorialTheme`, `terminalTheme`, `animeTheme`, `pixelTheme`, `brutalistTheme`, `sketchTheme` and `neonTheme`; they now
get the theme's outline, ink colour and shadow like TextField and Card. Checkbox, Radio and the Slider thumb drop the
default soft shadow for the theme's own. Your own expressive themes (`createTheme({ style })`) get the same fixes.
