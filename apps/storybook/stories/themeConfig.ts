import {
  FONT_STACKS, animeTheme, brutalistTheme, createTheme, neonTheme, pixelTheme, sketchTheme, withFont, withScaling, type Theme,
} from '@yourorg/ui';

export const storybookThemes: Record<string, Theme | undefined> = {
  default: undefined,
  violet: createTheme({ brand: '#7c3aed', tokens: { radius: { md: '6px', lg: '10px' } } }),
  teal: createTheme({ brand: '#0d9488', tokens: { radius: { md: '999px' } } }),
  anime: animeTheme,
  pixel: pixelTheme,
  brutalist: brutalistTheme,
  sketch: sketchTheme,
  neon: neonTheme,
};

export function resolveStorybookScaling(scalingId: unknown): number {
  const n = Number(scalingId);
  return n === 0.9 || n === 1.1 ? n : 1;
}

export function resolveStorybookTheme(themeId: unknown, fontId: unknown, scalingId?: unknown): Theme | undefined {
  const base = storybookThemes[String(themeId ?? 'default')] ?? storybookThemes.default;
  const themed = fontId === 'openDyslexic' ? withFont(base, FONT_STACKS.openDyslexic, { displayWeight: 700 }) : base;
  const scaling = resolveStorybookScaling(scalingId);
  return scaling !== 1 ? withScaling(themed, scaling) : themed;
}
