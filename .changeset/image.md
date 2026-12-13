---
'@chenho1998/ui': minor
---

Add `Image`: a picture in a frame that keeps its space while it loads (`ratio`, `height`, or 16:9 until the picture arrives), shows a pulsing skeleton, and fades the picture in; a picture already in the browser's cache shows at once. If it fails, `fallbackSrc` is tried once, then a picture icon (or your `fallback`) is shown, still named by `alt`. Also `fit`, `radius` from the theme's scale, and `skeleton={false}`. `className` and `style` go on the frame; the ref and the other attributes (`srcSet`, `sizes`, `loading` …) go on the `<img>`. Expressive themes frame it like their other surfaces, except a cover directly inside a `Card`.

The styles.css budget is now 19.5 KB gzip.
