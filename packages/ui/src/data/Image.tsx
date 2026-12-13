import * as React from 'react';
import { cx, mergeRefs } from '../utils';
import { ImageIcon } from '../icons';

type Status = 'loading' | 'loaded' | 'error';

export interface ImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'width' | 'height' | 'placeholder' | 'children'> {
  /**
   * What the picture shows. Screen readers read it, and it stays on the fallback when the picture cannot load.
   * Pass `""` for a decorative picture.
   */
  alt: string;
  /**
   * Width divided by height, e.g. `16 / 9`. Keeps the space while the picture loads, so nothing below it moves,
   * and crops the picture to fit (see `fit`). Without `ratio` or `height`, the frame is 16:9 until the picture
   * arrives and then takes the picture's own shape.
   */
  ratio?: number;
  /** Frame width; a number is pixels. Default: the full width available (never wider). */
  width?: number | string;
  /** Frame height; a number is pixels. */
  height?: number | string;
  /** How the picture fills a frame of set ratio or height. Default `'cover'` (crops to fill). */
  fit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  /** Corner rounding, from the theme's radius scale. Default `'md'`. */
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Tried once when `src` fails, before the fallback is shown. */
  fallbackSrc?: string;
  /** Shown in the frame when the picture cannot load. Default: a picture icon. `alt` stays its accessible name. */
  fallback?: React.ReactNode;
  /** Show a pulsing placeholder while the picture loads. Default `true`. */
  skeleton?: boolean;
}

interface State {
  key: string;
  /** 0: `src`, 1: `fallbackSrc`. */
  attempt: 0 | 1;
  status: Status;
}

/**
 * A picture in a frame that holds its space: a skeleton while it loads, then the picture fades in; if it fails,
 * `fallbackSrc` is tried and then a fallback is shown. `className` and `style` go on the frame; the ref and every
 * other attribute (`src`, `srcSet`, `sizes`, `loading`, `onLoad` …) go on the `<img>`.
 */
export const Image = /* @__PURE__ */ React.forwardRef<HTMLImageElement, ImageProps>(function Image(
  {
    src,
    alt,
    ratio,
    width,
    height,
    fit = 'cover',
    radius = 'md',
    fallbackSrc,
    fallback,
    skeleton = true,
    className,
    style,
    onLoad,
    onError,
    ...rest
  },
  ref,
) {
  const key = `${src ?? ''}\n${fallbackSrc ?? ''}`;
  const start = (): State =>
    src ? { key, attempt: 0, status: 'loading' } : fallbackSrc ? { key, attempt: 1, status: 'loading' } : { key, attempt: 0, status: 'error' };
  const [state, setState] = React.useState<State>(start);
  // A new src starts over; no effect needed, and no frame showing the old picture.
  const current = state.key === key ? state : start();
  const currentSrc = current.attempt === 0 ? src : fallbackSrc;

  // A picture already in the browser's cache is complete as soon as it is attached: show it straight away rather
  // than flashing the skeleton until the load event. (Also catches a picture that loaded before hydration.)
  const checkComplete = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) {
        setState((prev) => (prev.key === key && prev.status === 'loaded' ? prev : { key, attempt: prev.key === key ? prev.attempt : src ? 0 : 1, status: 'loaded' }));
      }
    },
    [key, src],
  );

  const sized = ratio != null || height != null || current.status !== 'loaded';
  const frameStyle: React.CSSProperties = {
    width,
    height,
    aspectRatio: ratio ?? (current.status !== 'loaded' && height == null ? 16 / 9 : undefined),
    borderRadius: radius === 'none' ? 0 : `var(--ui-radius-${radius})`,
    ...style,
  };

  return (
    <span
      className={cx('ui-image', className)}
      data-status={current.status}
      data-sized={sized || undefined}
      style={frameStyle}
    >
      {current.status !== 'error' ? (
        <img
          key={currentSrc}
          ref={mergeRefs(ref, checkComplete)}
          className="ui-image__img"
          src={currentSrc}
          alt={alt}
          style={{ objectFit: fit }}
          onLoad={(event) => {
            setState({ key, attempt: current.attempt, status: 'loaded' });
            onLoad?.(event);
          }}
          onError={(event) => {
            setState(
              current.attempt === 0 && fallbackSrc
                ? { key, attempt: 1, status: 'loading' }
                : { key, attempt: current.attempt, status: 'error' },
            );
            onError?.(event);
          }}
          {...rest}
        />
      ) : (
        <span
          className="ui-image__fallback"
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
        >
          {fallback ?? <ImageIcon className="ui-image__icon" />}
        </span>
      )}
      {current.status === 'loading' && skeleton ? <span aria-hidden="true" className="ui-skeleton ui-image__skeleton" /> : null}
    </span>
  );
});
