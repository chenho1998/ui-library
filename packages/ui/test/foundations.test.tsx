import * as React from 'react';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { contrast, tokens } from '@chenho1998/tokens';
import { Alert, Avatar, AvatarGroup, Grid, ThemeProvider, animeTheme, createTheme, withFont, withScaling, FONT_STACKS } from '../src';
import { axeViolations, renderUI } from './utils';

type ColorTokens = { color: Record<'light' | 'dark', Record<string, string>> };
const colors = (tokens as unknown as ColorTokens).color;

describe('Surface and field tokens', () => {
  it.each(['light', 'dark'] as const)('keeps input outlines at 3:1 on every surface in %s mode', (scheme) => {
    const c = colors[scheme];
    for (const surface of ['bg', 'surface', 'surface-raised', 'surface-overlay']) {
      expect(contrast(c['border-input']!, c[surface]!)).toBeGreaterThanOrEqual(3);
    }
  });

  it('lifts raised and overlay surfaces above the page in dark mode only', () => {
    const lum = (hex: string) => contrast(hex, '#000000');
    expect(colors.light['surface-raised']).toBe(colors.light.surface);
    expect(lum(colors.dark['surface-raised']!)).toBeGreaterThan(lum(colors.dark.surface!));
    expect(lum(colors.dark['surface-overlay']!)).toBeGreaterThan(lum(colors.dark['surface-raised']!));
  });
});

describe('Avatar colours', () => {
  const hueOf = (name: string) => {
    const { unmount } = renderUI(<Avatar name={name} data-testid="a" />);
    const hue = screen.getByTestId('a').style.getPropertyValue('--_hue');
    unmount();
    return hue;
  };

  it('picks the same hue for the same name and spreads different names across hues', () => {
    expect(hueOf('Aisha Rahman')).toBe(hueOf('Aisha Rahman'));
    const hues = new Set(['Aisha Rahman', 'Daniel Lim', 'Marcus Wong', 'Wei Ling Tan', 'Priya Nair', 'Ravi Kumar'].map(hueOf));
    expect(hues.size).toBeGreaterThanOrEqual(3);
  });

  it('uses one colour for everyone with tone="accent" and keeps caller styles', () => {
    renderUI(
      <>
        <Avatar name="Aisha Rahman" tone="accent" data-testid="accent" />
        <Avatar name="Daniel Lim" style={{ marginInline: 4 }} data-testid="auto" />
      </>,
    );
    const accent = screen.getByTestId('accent');
    expect(accent).toHaveAttribute('data-tone', 'accent');
    expect(accent.style.getPropertyValue('--_hue')).toBe('');
    const auto = screen.getByTestId('auto');
    expect(auto).toHaveAttribute('data-tone', 'auto');
    expect(auto.style.marginInline).toBe('4px');
  });
});

describe('AvatarGroup', () => {
  const team = ['Aisha Rahman', 'Daniel Lim', 'Marcus Wong', 'Priya Nair'];

  it('shows up to max avatars, counts the rest, and passes its size down', async () => {
    const { container } = renderUI(
      <AvatarGroup aria-label="Project members" max={2} size="sm">
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>,
    );
    const group = screen.getByRole('group', { name: 'Project members' });
    const avatars = group.querySelectorAll('.ui-avatar');
    expect(avatars).toHaveLength(3);
    expect(avatars[0]).toHaveAttribute('data-size', 'sm');
    expect(screen.getByText('+2')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('2 more')).toHaveClass('ui-visually-hidden');
    expect(screen.queryByText('Marcus Wong')).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('shows everyone without max and translates the count', () => {
    renderUI(
      <>
        <AvatarGroup aria-label="All">
          {team.map((name) => (
            <Avatar key={name} name={name} size="lg" />
          ))}
        </AvatarGroup>
        <ThemeProvider locale={{ moreItems: (n) => `${n} lagi` }}>
          <AvatarGroup aria-label="Some" max={1}>
            <Avatar name="Aisha Rahman" />
            <Avatar name="Daniel Lim" />
          </AvatarGroup>
        </ThemeProvider>
      </>,
    );
    const all = screen.getByRole('group', { name: 'All' });
    expect(all.querySelectorAll('.ui-avatar')).toHaveLength(4);
    expect(all.querySelector('.ui-avatar')).toHaveAttribute('data-size', 'lg'); // an avatar's own size wins
    expect(screen.getByText('1 lagi')).toBeInTheDocument();
  });
});

describe('Alert variants', () => {
  it('defaults to soft and accepts outline and accent', () => {
    renderUI(
      <>
        <Alert title="Soft" />
        <Alert title="Outline" variant="outline" />
        <Alert title="Accent" variant="accent" tone="warning" />
      </>,
    );
    const alertOf = (title: string) => screen.getByText(title).closest('.ui-alert');
    expect(alertOf('Soft')).toHaveAttribute('data-variant', 'soft');
    expect(alertOf('Outline')).toHaveAttribute('data-variant', 'outline');
    expect(alertOf('Accent')).toHaveAttribute('data-variant', 'accent');
    expect(alertOf('Accent')).toHaveAttribute('data-tone', 'warning');
  });
});

describe('Grid stretch', () => {
  it('keeps empty columns by default and stretches children with stretch', () => {
    renderUI(
      <>
        <Grid data-testid="fill" minChildWidth="200px" />
        <Grid data-testid="fit" minChildWidth="200px" stretch />
      </>,
    );
    expect(screen.getByTestId('fill').style.gridTemplateColumns).toContain('auto-fill');
    expect(screen.getByTestId('fit').style.gridTemplateColumns).toContain('auto-fit');
  });
});

describe('Theme scaling', () => {
  it('sets --ui-scaling and data-ui-scaling for a density other than 1', () => {
    const compact = createTheme({ scaling: 0.9 });
    expect(compact.vars['--ui-scaling']).toBe('0.9');
    expect(compact.scaling).toBe(0.9);
    const { container } = renderUI(<ThemeProvider theme={withFont(compact, FONT_STACKS.openDyslexic)}>x</ThemeProvider>);
    const root = container.querySelectorAll('.ui-theme')[1] as HTMLElement;
    expect(root).toHaveAttribute('data-ui-scaling', '0.9');
    expect(root.style.getPropertyValue('--ui-scaling')).toBe('0.9');
  });

  it('ignores 1 and invalid values', () => {
    for (const scaling of [1, 0, -1, Number.NaN]) {
      const theme = createTheme({ scaling });
      expect(theme.vars['--ui-scaling']).toBeUndefined();
      expect(theme.scaling).toBeUndefined();
    }
  });

  it('scales any existing or default theme with withScaling and resets cleanly at 1', () => {
    const compactAnime = withScaling(animeTheme, 0.9);
    expect(compactAnime.style).toBe('anime');
    expect(compactAnime.scaling).toBe(0.9);
    expect(compactAnime.vars['--ui-scaling']).toBe('0.9');
    expect(animeTheme.scaling).toBeUndefined();
    expect(animeTheme.vars['--ui-scaling']).toBeUndefined();

    const resetAnime = withScaling(compactAnime, 1);
    expect(resetAnime.style).toBe('anime');
    expect(resetAnime.scaling).toBeUndefined();
    expect(resetAnime.vars['--ui-scaling']).toBeUndefined();

    const comfortableDefault = withScaling(undefined, 1.1);
    expect(comfortableDefault.scaling).toBe(1.1);
    expect(comfortableDefault.vars['--ui-scaling']).toBe('1.1');

    const { container } = renderUI(
      <ThemeProvider theme={withFont(compactAnime, FONT_STACKS.openDyslexic)}>x</ThemeProvider>,
    );
    const root = container.querySelectorAll('.ui-theme')[1] as HTMLElement;
    expect(root).toHaveAttribute('data-ui-style', 'anime');
    expect(root).toHaveAttribute('data-ui-scaling', '0.9');
    expect(root.style.getPropertyValue('--ui-font-sans')).toBe(FONT_STACKS.openDyslexic);
  });
});
