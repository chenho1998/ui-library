import * as React from 'react';
import { CopyButton } from '../actions';
import { cx } from '../utils';

/* ---------- Code (inline) ---------- */
export interface CodeProps extends React.HTMLAttributes<HTMLElement> {
  /** Colour meaning. Default `'neutral'`. */
  tone?: 'neutral' | 'accent';
}

/** Inline monospace token or identifier inside running prose. */
export const Code = /* @__PURE__ */ React.forwardRef<HTMLElement, CodeProps>(function Code(
  { tone = 'neutral', className, ...rest },
  ref,
) {
  return <code ref={ref} className={cx('ui-code', className)} data-tone={tone} {...rest} />;
});

/* ---------- CodeBlock ---------- */
export interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Source text displayed and copied to the clipboard. */
  code: string;
  /** Optional language badge (e.g. `'tsx'`, `'bash'`, `'css'`). */
  language?: string;
  /** Optional filename or header caption (e.g. `'App.tsx'`). */
  title?: React.ReactNode;
  /** `'dark'` (obsidian terminal, default) or `'surface'` (adapts to light/dark theme surface). */
  surface?: 'dark' | 'surface';
  /** Render 1-based line numbers in a non-selectable gutter. Default `false`. */
  showLineNumbers?: boolean;
  /** 1-based line numbers to accentuate. */
  highlightLines?: number[];
  /** Include a CopyButton control. Default `true`. */
  copyable?: boolean;
  /** Optional custom controls in the header bar (e.g. package-manager tabs). */
  actions?: React.ReactNode;
}

/** Framed multi-line source snippet or terminal block with optional line numbers, highlighted lines and 1-click copy. */
export const CodeBlock = /* @__PURE__ */ React.forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  {
    code,
    language,
    title,
    surface = 'dark',
    showLineNumbers = false,
    highlightLines,
    copyable = true,
    actions,
    className,
    ...rest
  },
  ref,
) {
  const trimmed = code.replace(/\n$/, '');
  const lines = trimmed.split('\n');
  const highlighted = React.useMemo(() => new Set(highlightLines ?? []), [highlightLines]);
  const hasHeader = Boolean(title || language || actions || copyable);

  return (
    <div ref={ref} className={cx('ui-codeblock', className)} data-surface={surface} {...rest}>
      {hasHeader ? (
        <div className="ui-codeblock__header">
          <div className="ui-codeblock__meta">
            {language ? <span className="ui-codeblock__lang">{language}</span> : null}
            {title ? <span className="ui-codeblock__title">{title}</span> : null}
          </div>
          <div className="ui-codeblock__actions">
            {actions}
            {copyable ? (
              <CopyButton
                value={trimmed}
                size="sm"
                variant="ghost"
                tone="neutral"
                label="Copy"
                copiedLabel="Copied"
                className="ui-codeblock__copy"
              />
            ) : null}
          </div>
        </div>
      ) : null}
      <pre className="ui-codeblock__pre">
        <code className="ui-codeblock__code">
          {lines.map((line, idx) => {
            const lineNo = idx + 1;
            const isHi = highlighted.has(lineNo);
            return (
              <span key={lineNo} className="ui-codeblock__line" data-highlighted={isHi || undefined}>
                {showLineNumbers ? (
                  <span className="ui-codeblock__gutter" aria-hidden="true">
                    {lineNo}
                  </span>
                ) : null}
                <span className="ui-codeblock__text">{line || ' '}</span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
});
