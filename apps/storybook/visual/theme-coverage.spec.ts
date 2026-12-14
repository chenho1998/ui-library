import { expect, test } from '@playwright/test';
import { waitForFonts } from './fonts';
import { linuxOnly } from './platform';

linuxOnly();

/**
 * Checks that every built-in expressive theme restyles every control and surface, using the
 * "Getting Started/Theme coverage" story. Two checks per theme:
 *  1. Match: controls are outlined like the theme's TextField and surfaces like its Card (same border width and colour,
 *     and an offset shadow when those have one). Bordered details use the theme's ink colour.
 *  2. Changed: each element looks different with the theme's recipe switched off (data-ui-style removed), so nothing
 *     keeps the default look.
 * When you add a component, add it to the story and to the lists below.
 */
const themes = ['editorial', 'terminal', 'anime', 'pixel', 'brutalist', 'sketch', 'neon'] as const;

const CONTROLS = [
  '.ui-input', '.ui-textarea', '.ui-select__trigger', '.ui-tag-input', '.ui-pin__box', '.ui-segmented', '.ui-menubar', '.ui-editable__input',
  ".ui-button[data-variant='solid']", ".ui-button[data-variant='outline']",
];
const SURFACES = [
  '.ui-card', '.ui-alert', '.ui-banner', '.ui-collapsible', ".ui-fieldset[data-variant='card']", '.ui-table-wrap', '.ui-codeblock',
  '.ui-navigation-menu__content', '.ui-choice-card', '.ui-sortable__item', '.ui-image',
];
/** Smaller bordered parts: their border uses the theme ink (side: which border to read). */
const INKED: Array<{ selector: string; side: 'top' | 'inline-end' }> = [
  { selector: '.ui-upload__zone', side: 'top' },
  { selector: '.ui-kbd', side: 'top' },
  { selector: ".ui-checkbox[data-state='unchecked']", side: 'top' },
  { selector: ".ui-radio[data-state='unchecked']", side: 'top' },
  { selector: '.ui-sidebar', side: 'inline-end' },
  { selector: '.ui-collapsible__content', side: 'top' },
  { selector: ".ui-stepper__step[data-status='upcoming'] .ui-stepper__indicator", side: 'top' },
];
/** Must look different from the un-themed recipe (border or shadow). */
const CHANGED = [
  ...CONTROLS, ...SURFACES, ...INKED.map((i) => i.selector),
  '.ui-checkbox', '.ui-radio', '.ui-slider__thumb', '.ui-switch', '.ui-avatar', '.ui-badge', '.ui-tag',
  ".ui-segmented__item[data-state='on']", ".ui-toggle[data-state='on']", ".ui-choice-card:has(> [data-state='checked'])",
];
/** Must not keep the default soft shadow (their shadow must differ from the un-themed one). */
const SHADOW_CHANGED = ['.ui-checkbox', '.ui-radio', '.ui-slider__thumb', '.ui-pin__box'];

for (const theme of themes) {
  test(`theme coverage: ${theme}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const globals = encodeURIComponent(`scheme:light;theme:${theme};font:theme`);
    await page.goto(`/iframe.html?id=getting-started-theme-coverage--coverage&viewMode=story&globals=${globals}`, {
      waitUntil: 'networkidle',
    });
    await expect(page.locator('#storybook-root [data-ui-style]').first()).toBeVisible();
    await waitForFonts(page);

    const problems = await page.evaluate(
      ({ controls, surfaces, inked, changed, shadowChanged }) => {
        const out: string[] = [];
        const root = document.querySelector<HTMLElement>('#storybook-root [data-ui-style]');
        if (!root) return ['no [data-ui-style] root'];

        const side = (cs: CSSStyleDeclaration, s: 'top' | 'inline-end') =>
          s === 'top'
            ? { w: cs.borderTopWidth, c: cs.borderTopColor }
            : { w: cs.borderInlineEndWidth, c: cs.borderInlineEndColor };
        const sig = (el: Element) => {
          const cs = getComputedStyle(el);
          return [cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor, cs.borderInlineEndColor, cs.boxShadow, cs.backgroundColor].join(' | ');
        };
        const first = (sel: string) => root.querySelector(sel);
        // Transitions would make getComputedStyle report the old value right after the recipe is switched off.
        const still = document.createElement('style');
        still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
        document.head.appendChild(still);

        // The theme's ink colour, resolved to the same format getComputedStyle uses for borders.
        const probe = document.createElement('span');
        probe.style.color = 'var(--ui-color-style-ink, currentcolor)';
        root.appendChild(probe);
        const ink = getComputedStyle(probe).color;
        probe.remove();

        const matchGroup = (refSel: string, members: string[], kind: string) => {
          const ref = first(refSel);
          if (!ref) return out.push(`${kind}: reference ${refSel} not found`);
          const r = getComputedStyle(ref);
          const refHasShadow = r.boxShadow !== 'none';
          for (const sel of members) {
            const el = first(sel);
            if (!el) {
              out.push(`${sel}: not found in the story`);
              continue;
            }
            const cs = getComputedStyle(el);
            if (cs.borderTopWidth !== r.borderTopWidth) out.push(`${sel}: border width ${cs.borderTopWidth}, ${kind} has ${r.borderTopWidth}`);
            if (cs.borderTopColor !== r.borderTopColor) out.push(`${sel}: border colour ${cs.borderTopColor}, ${kind} has ${r.borderTopColor}`);
            if (refHasShadow && cs.boxShadow === 'none') out.push(`${sel}: no shadow, ${kind} has one`);
          }
        };
        matchGroup('.ui-input', controls, 'TextField');
        matchGroup('.ui-card', surfaces, 'Card');

        for (const { selector, side: s } of inked) {
          const el = first(selector);
          if (!el) {
            out.push(`${selector}: not found in the story`);
            continue;
          }
          const b = side(getComputedStyle(el), s);
          if (b.c !== ink) out.push(`${selector}: ${s} border ${b.c}, theme ink is ${ink}`);
        }

        // Compare each element with the theme recipe switched off.
        const themed = changed.map((sel) => {
          const el = first(sel);
          return el ? sig(el) : null;
        });
        const themedShadow = shadowChanged.map((sel) => {
          const el = first(sel);
          return el ? getComputedStyle(el).boxShadow : null;
        });
        const styled = [...document.querySelectorAll<HTMLElement>('[data-ui-style]')].map((el) => [el, el.dataset.uiStyle!] as const);
        styled.forEach(([el]) => el.removeAttribute('data-ui-style'));
        changed.forEach((sel, i) => {
          const el = first(sel);
          if (!el || themed[i] === null) return out.push(`${sel}: not found in the story`);
          if (sig(el) === themed[i]) out.push(`${sel}: looks the same with the theme recipe off`);
        });
        shadowChanged.forEach((sel, i) => {
          const el = first(sel);
          if (!el || themedShadow[i] === null) return out.push(`${sel}: not found in the story`);
          const plain = getComputedStyle(el).boxShadow;
          if (plain !== 'none' && plain === themedShadow[i]) out.push(`${sel}: keeps the default shadow (${plain})`);
        });
        styled.forEach(([el, v]) => el.setAttribute('data-ui-style', v));
        still.remove();
        return [...new Set(out)];
      },
      { controls: CONTROLS, surfaces: SURFACES, inked: INKED, changed: CHANGED, shadowChanged: SHADOW_CHANGED },
    );

    expect(problems, `Components ${theme} does not restyle`).toEqual([]);
    expect(errors, `Console/page errors under ${theme}`).toEqual([]);
    await expect(page).toHaveScreenshot(`theme-coverage-${theme}.png`, { fullPage: true });
  });
}
