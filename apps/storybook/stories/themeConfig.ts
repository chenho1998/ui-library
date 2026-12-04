import {
  FONT_STACKS, animeTheme, brutalistTheme, createTheme, neonTheme, pixelTheme, sketchTheme, withFont, withScaling, type Theme,
} from '@yourorg/ui';

export const storybookThemes: Record<string, Theme | undefined> = {
  default: undefined,
  violet: createTheme({ brand: '#7c3aed', tokens: { radius: { md: '6px', lg: '10px' } } }),
  teal: createTheme({
    brand: '#0d9488',
    tokens: { radius: { sm: '8px', md: '12px', lg: '16px' } },
    components: { 'button-radius': '999px', 'input-radius': '999px' },
  }),
  anime: animeTheme,
  pixel: pixelTheme,
  brutalist: brutalistTheme,
  sketch: sketchTheme,
  neon: neonTheme,
};

export const storybookFonts: Record<string, { stack: string; displayWeight?: number } | undefined> = {
  theme: undefined,
  roboto: { stack: FONT_STACKS.roboto },
  plusJakartaSans: { stack: FONT_STACKS.plusJakartaSans },
  dmSans: { stack: FONT_STACKS.dmSans },
  ibmPlexSans: { stack: FONT_STACKS.ibmPlexSans },
  spaceGrotesk: { stack: FONT_STACKS.spaceGrotesk },
  lora: { stack: FONT_STACKS.lora },
  openDyslexic: { stack: FONT_STACKS.openDyslexic, displayWeight: 700 },
  system: { stack: FONT_STACKS.system },
};

export function resolveStorybookScaling(scalingId: unknown): number {
  const n = Number(scalingId);
  return n === 0.9 || n === 1.1 ? n : 1;
}

export function resolveStorybookTheme(themeId: unknown, fontId: unknown, scalingId?: unknown): Theme | undefined {
  const base = storybookThemes[String(themeId ?? 'default')] ?? storybookThemes.default;
  const fontSpec = storybookFonts[String(fontId ?? 'theme')];
  const themed = fontSpec
    ? withFont(base, fontSpec.stack, fontSpec.displayWeight !== undefined ? { displayWeight: fontSpec.displayWeight } : undefined)
    : base;
  const scaling = resolveStorybookScaling(scalingId);
  return scaling !== 1 ? withScaling(themed, scaling) : themed;
}
