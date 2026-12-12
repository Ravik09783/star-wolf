import type { ReactNode } from 'react';
import { cx } from './cx';
import { InfoTip } from './InfoTip';

/**
 * Card — the white panel every insights block sits in.
 * Props: title?, description?, info? (ⓘ sentence), actions? (top-right), padded? (default true), id?, className?, children.
 */
export function Card({
  title,
  description,
  info,
  actions,
  padded = true,
  id,
  className,
  bodyClassName,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  info?: string;
  actions?: ReactNode;
  padded?: boolean;
  id?: string;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cx(
        'min-w-0 rounded-xl border border-border bg-card text-card-foreground shadow-soft print:break-inside-avoid print:shadow-none',
        className,
      )}
    >
      {title || actions ? (
        <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title ? (
              <h2 className="flex items-center gap-1.5 font-sans text-[0.9375rem] font-semibold leading-6 tracking-normal">
                <span className="min-w-0">{title}</span>
                {info ? <InfoTip text={info} /> : null}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cx(padded && 'p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}
