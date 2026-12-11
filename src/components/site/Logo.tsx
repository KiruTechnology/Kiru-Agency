import type { CSSProperties } from 'react';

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

export const LogoLoader = () => (
  <div
    className="fixed inset-0 z-[100] grid place-items-center bg-background"
    role="status"
    aria-label="Loading Kiru Tech"
  >
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 56 56" className="h-16 w-16" aria-hidden="true">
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
      <span className="text-xs font-semibold uppercase tracking-[0.24em] text-navy">Kiru Tech</span>
    </div>
  </div>
);
