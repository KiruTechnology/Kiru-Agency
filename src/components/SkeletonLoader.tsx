import { cn } from "@/lib/utils";
import { LogoLoader, type LogoLoaderSize } from "@/components/site/Logo";

type SkeletonLoaderProps = {
  label: string;
  size?: "page" | "compact";
  layout?: "content" | "cards" | "table";
  showLogo?: boolean;
  logoSize?: LogoLoaderSize;
  rows?: number;
  className?: string;
};

const SkeletonBlock = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("animate-pulse bg-muted", className)} />
);

export const SkeletonLoader = ({
  label,
  size = "page",
  layout = "content",
  showLogo = size === "page",
  logoSize,
  rows = 4,
  className,
}: SkeletonLoaderProps) => {
  const rowCount = Math.max(1, rows);

  if (size === "compact") {
    return (
      <div
        role="status"
        aria-label={label}
        aria-busy="true"
        className={cn("relative space-y-3", className)}
      >
        {!showLogo && <p className="text-xs text-muted-foreground">{label}</p>}
        {layout === "table" ? (
          <div className="divide-y divide-border border-y border-border">
            {Array.from({ length: rowCount }, (_, index) => (
              <div key={index} className="grid grid-cols-4 items-center gap-3 py-3">
                <SkeletonBlock className="h-8 w-8" />
                <SkeletonBlock className="h-3 w-4/5" />
                <SkeletonBlock className="h-3 w-3/5" />
                <SkeletonBlock className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : layout === "cards" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: rowCount }, (_, index) => (
              <div key={index} className="space-y-3 border border-border bg-card p-4">
                <SkeletonBlock className="h-4 w-2/5" />
                <SkeletonBlock className="h-3 w-full" />
                <SkeletonBlock className="h-3 w-3/4" />
                <SkeletonBlock className="h-2 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {Array.from({ length: rowCount }, (_, index) => (
              <SkeletonBlock key={index} className="h-3 w-full" />
            ))}
          </div>
        )}
        {showLogo && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <div className="flex flex-col items-center gap-2">
              <LogoLoader
                label={label}
                size={logoSize ?? "sm"}
                fullScreen={false}
                decorative
                showLabel={false}
                className="rounded-md bg-background/90 px-3 shadow-soft backdrop-blur-sm"
              />
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className={cn("relative min-h-screen bg-muted/40 px-4 py-8 sm:px-6", className)}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {!showLogo && <p className="text-sm text-muted-foreground">{label}</p>}
        <div className="space-y-3">
          <SkeletonBlock className="h-8 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-4 border border-border bg-card p-5">
              <SkeletonBlock className="h-3 w-2/5" />
              <SkeletonBlock className="h-8 w-1/3" />
              <SkeletonBlock className="h-3 w-3/4" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="space-y-4 border border-border bg-card p-5">
              <SkeletonBlock className="h-5 w-2/5" />
              {Array.from({ length: 3 }, (_, row) => (
                <div key={row} className="flex items-center gap-3 border-t border-border pt-4">
                  <SkeletonBlock className="h-9 w-9 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-3 w-3/5" />
                    <SkeletonBlock className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {showLogo && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <div className="flex flex-col items-center gap-2">
            <LogoLoader
              label={label}
              size={logoSize ?? "lg"}
              fullScreen={false}
              decorative
              showLabel={false}
              className="rounded-md bg-background/90 px-5 shadow-soft backdrop-blur-sm"
            />
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      )}
    </div>
  );
};
