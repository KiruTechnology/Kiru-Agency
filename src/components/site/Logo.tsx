interface LogoProps {
  className?: string;
  variant?: "navy" | "light";
}

/**
 * Kiru Tech logo mark — a blocky, stacked monogram "K"
 * built from offset rectangular blocks suggesting a layered
 * stack architecture. One gold accent block for emphasis.
 */
export const LogoMark = ({ className, variant = "navy" }: LogoProps) => {
  const primary = variant === "navy" ? "hsl(var(--navy))" : "hsl(0 0% 100%)";
  const accent = "hsl(var(--gold))";

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Kiru Tech logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Vertical spine — three stacked blocks */}
      <rect x="8" y="8" width="14" height="14" rx="1.5" fill={primary} />
      <rect x="8" y="25" width="14" height="14" rx="1.5" fill={primary} />
      <rect x="8" y="42" width="14" height="14" rx="1.5" fill={primary} />

      {/* Upper arm — block ascending */}
      <rect x="25" y="8" width="14" height="14" rx="1.5" fill={primary} />
      <rect x="42" y="8" width="14" height="14" rx="1.5" fill={primary} opacity="0.85" />

      {/* Center pivot — gold accent */}
      <rect x="25" y="25" width="14" height="14" rx="1.5" fill={accent} />

      {/* Lower arm — block descending */}
      <rect x="25" y="42" width="14" height="14" rx="1.5" fill={primary} />
      <rect x="42" y="42" width="14" height="14" rx="1.5" fill={primary} opacity="0.85" />
    </svg>
  );
};

export const LogoLockup = ({
  className,
  variant = "navy",
}: LogoProps) => {
  const text = variant === "navy" ? "text-navy" : "text-white";
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark variant={variant} className="h-9 w-9" />
      <span className={`font-display text-xl font-semibold ${text}`}>
        Kiru<span className="text-gold">.</span>tech
      </span>
    </div>
  );
};
