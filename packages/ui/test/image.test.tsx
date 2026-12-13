import * as React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Image } from '../src';
import { axeViolations, renderUI } from './utils';

const frame = (container: HTMLElement) => container.querySelector<HTMLElement>('.ui-image')!;

describe('Image', () => {
  it('shows a skeleton while loading, then the picture', async () => {
    const onLoad = vi.fn();
    const { container } = renderUI(<Image src="/cover.jpg" alt="Team offsite in Langkawi" ratio={4 / 3} onLoad={onLoad} />);
    const img = screen.getByRole('img', { name: 'Team offsite in Langkawi' });
    expect(frame(container)).toHaveAttribute('data-status', 'loading');
    expect(frame(container).style.aspectRatio).toMatch(/^1\.333/);
    // The picture is in the page (so the browser loads it, lazily if asked) and the skeleton is hidden from screen readers.
    expect(container.querySelector('.ui-image__skeleton')).toHaveAttribute('aria-hidden', 'true');
    expect(await axeViolations(container)).toEqual([]);

    fireEvent.load(img);
    expect(frame(container)).toHaveAttribute('data-status', 'loaded');
    expect(container.querySelector('.ui-image__skeleton')).toBeNull();
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it('shows the fallback, named by alt, when the picture fails', async () => {
    const onError = vi.fn();
    const { container } = renderUI(<Image src="/missing.jpg" alt="Product photo" onError={onError} />);
    fireEvent.error(screen.getByRole('img', { name: 'Product photo' }));
    expect(frame(container)).toHaveAttribute('data-status', 'error');
    expect(container.querySelector('img')).toBeNull();
    const fallback = screen.getByRole('img', { name: 'Product photo' });
    expect(fallback).toHaveClass('ui-image__fallback');
    expect(fallback.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ui-image__skeleton')).toBeNull();
    // Without a ratio the frame keeps a 16:9 box rather than collapsing.
    expect(frame(container).style.aspectRatio).toMatch(/^1\.777/);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('shows a picture the browser already has straight away, without the skeleton', () => {
    const proto = HTMLImageElement.prototype;
    const complete = vi.spyOn(proto, 'complete', 'get').mockReturnValue(true);
    const natural = vi.spyOn(proto, 'naturalWidth', 'get').mockReturnValue(1200);
    try {
      const { container } = renderUI(<Image src="/cached.jpg" alt="Cached" ratio={1} />);
      expect(frame(container)).toHaveAttribute('data-status', 'loaded');
      expect(container.querySelector('.ui-image__skeleton')).toBeNull();
    } finally {
      complete.mockRestore();
      natural.mockRestore();
    }
  });

  it('tries fallbackSrc once before giving up', () => {
    const { container } = renderUI(<Image src="/a.jpg" fallbackSrc="/b.jpg" alt="Map" />);
    fireEvent.error(screen.getByRole('img', { name: 'Map' }));
    const second = screen.getByRole('img', { name: 'Map' });
    expect(second).toHaveAttribute('src', '/b.jpg');
    expect(frame(container)).toHaveAttribute('data-status', 'loading');
    fireEvent.error(second);
    expect(frame(container)).toHaveAttribute('data-status', 'error');
    expect(screen.getByRole('img', { name: 'Map' })).toHaveClass('ui-image__fallback');
  });

  it('uses fallbackSrc when there is no src, and the fallback when there is neither', () => {
    const { container, rerender } = renderUI(<Image src={undefined} fallbackSrc="/b.jpg" alt="Map" />);
    expect(screen.getByRole('img', { name: 'Map' })).toHaveAttribute('src', '/b.jpg');
    rerender(<Image alt="Map" fallback="No preview" />);
    expect(frame(container)).toHaveAttribute('data-status', 'error');
    expect(screen.getByRole('img', { name: 'Map' })).toHaveTextContent('No preview');
  });

  it('starts over when src changes', () => {
    const { container, rerender } = renderUI(<Image src="/a.jpg" alt="Slide" />);
    fireEvent.error(screen.getByRole('img', { name: 'Slide' }));
    expect(frame(container)).toHaveAttribute('data-status', 'error');
    rerender(<Image src="/b.jpg" alt="Slide" />);
    expect(frame(container)).toHaveAttribute('data-status', 'loading');
    expect(screen.getByRole('img', { name: 'Slide' })).toHaveAttribute('src', '/b.jpg');
  });

  it('keeps a decorative picture and its fallback away from screen readers', async () => {
    const { container } = renderUI(<Image src="/texture.png" alt="" />);
    expect(screen.queryByRole('img')).toBeNull();
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('.ui-image__fallback')).toHaveAttribute('aria-hidden', 'true');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('puts className and style on the frame, and the ref and other attributes on the img', () => {
    const ref = React.createRef<HTMLImageElement>();
    const { container } = renderUI(
      <Image ref={ref} src="/a.jpg" alt="Chart" className="hero" style={{ marginTop: 8 }} width={320} height={180}
        radius="none" fit="contain" loading="lazy" skeleton={false} data-testid="pic" />,
    );
    const el = frame(container);
    expect(el).toHaveClass('ui-image', 'hero');
    expect(el.style.marginTop).toBe('8px');
    expect(el.style.width).toBe('320px');
    expect(el.style.height).toBe('180px');
    expect(el.style.aspectRatio).toBe('');
    expect(el.style.borderRadius).toBe('0px');
    expect(ref.current).toBe(screen.getByTestId('pic'));
    expect(ref.current).toHaveAttribute('loading', 'lazy');
    expect(ref.current!.style.objectFit).toBe('contain');
    expect(container.querySelector('.ui-image__skeleton')).toBeNull();
  });
});
