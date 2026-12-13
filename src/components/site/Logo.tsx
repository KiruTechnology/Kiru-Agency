import type { CSSProperties } from 'react';

export type LogoLoaderSize = 'sm' | 'md' | 'lg';

interface LogoProps {
  className?: string;
  variant?: 'navy' | 'light';
}

/**
 * Kiru Tech logo mark — a blocky, stacked monogram "K"
 * built from offset rectangular blocks suggesting a layered
 * stack architecture. One gold accent block for emphasis.
 */
export const LogoMark = ({ className, variant = 'navy' }: LogoProps) => {
  const primary = variant === 'navy' ? 'hsl(var(--navy))' : 'hsl(0 0% 100%)';
  const accent = 'hsl(var(--gold))';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Kiru Tech logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Vertical spine — three stacked blocks */}
      <rect x="8" y="8" width="14" height="14" fill={primary} />
      <rect x="8" y="25" width="14" height="14" fill={primary} />
      <rect x="8" y="42" width="14" height="14" fill={primary} />

      {/* Upper arm — block ascending */}
      <rect x="25" y="8" width="14" height="14" fill={primary} />
      <rect x="42" y="8" width="14" height="14" fill={primary} opacity="0.85" />

      {/* Center pivot — gold accent */}
      <rect x="25" y="25" width="14" height="14" fill={accent} />

      {/* Lower arm — block descending */}
      <rect x="25" y="42" width="14" height="14" fill={primary} />
      <rect x="42" y="42" width="14" height="14" fill={primary} opacity="0.85" />
    </svg>
  );
};

export const LogoLockup = ({ className, variant = 'navy' }: LogoProps) => {
  const text = variant === 'navy' ? 'text-navy' : 'text-white';
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ''}`}>
      <LogoMark variant={variant} className="h-9 w-9" />
      <span className={`font-display text-xl font-semibold ${text}`}>
        Kiru<span className="text-gold">.</span>tech
      </span>
    </div>
  );
};

type LogoLoaderProps = {
  label?: string;
  size?: LogoLoaderSize;
  fullScreen?: boolean;
  decorative?: boolean;
  showLabel?: boolean;
  className?: string;
};

const loaderSizeClasses: Record<LogoLoaderSize, { icon: string; label: string; gap: string }> = {
  sm: { icon: 'h-8 w-8', label: 'text-[10px]', gap: 'gap-2' },
  md: { icon: 'h-12 w-12', label: 'text-[11px]', gap: 'gap-3' },
  lg: { icon: 'h-16 w-16', label: 'text-xs', gap: 'gap-4' },
};

export const LogoLoader = ({
  label = 'Loading Kiru Tech',
  size = 'lg',
  fullScreen = true,
  decorative = false,
  showLabel = true,
  className,
}: LogoLoaderProps) => (
  <div
    className={`${fullScreen ? 'fixed inset-0 z-[100] min-h-screen bg-background' : 'w-fit py-3'} grid place-items-center ${className ?? ''}`}
    {...(decorative
      ? { 'aria-hidden': true }
      : { role: 'status', 'aria-label': label, 'aria-busy': true })}
  >
    <div className={`flex flex-col items-center ${loaderSizeClasses[size].gap}`}>
      <svg viewBox="0 0 56 56" className={loaderSizeClasses[size].icon} aria-hidden="true">
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="2"
          y="2"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="19"
          y="2"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="36"
          y="2"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="2"
          y="19"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--gold))' } as CSSProperties}
          x="19"
          y="19"
          width="14"
          height="14"
          fill="hsl(var(--gold))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="2"
          y="36"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="19"
          y="36"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
        <rect
          className="kiru-loader-tile"
          style={{ '--tile-color': 'hsl(var(--navy))' } as CSSProperties}
          x="36"
          y="36"
          width="14"
          height="14"
          fill="hsl(var(--navy))"
        />
      </svg>
      {showLabel && (
        <span className={`${loaderSizeClasses[size].label} font-semibold uppercase tracking-[0.2em] text-navy`}>
          {label}
        </span>
      )}
    </div>
  </div>
);
