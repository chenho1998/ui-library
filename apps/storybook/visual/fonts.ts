import type { Page } from '@playwright/test';

/**
 * Waits until the text on the page is drawn in its real fonts. `document.fonts.ready` alone only covers faces the page
 * has already asked for, so a screenshot taken straight after it can catch the fallback font. This asks for every
 * family, weight and style the page's text uses, waits for those, then for two frames so the new metrics are laid out.
 */
export async function waitForFonts(page: Page) {
  await page.evaluate(async () => {
    const specs = new Set<string>();
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const hasText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      specs.add(`${cs.fontStyle} ${cs.fontWeight} 16px ${cs.fontFamily}`);
    }
    await Promise.all([...specs].map((spec) => document.fonts.load(spec).catch(() => [])));
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
