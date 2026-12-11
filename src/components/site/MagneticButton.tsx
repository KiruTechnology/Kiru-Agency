import { useRef, type PointerEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

type MagneticButtonProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export const MagneticButton = ({ href, children, className = "" }: MagneticButtonProps) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const { pathname } = useLocation();

  const move = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === "touch" || !ref.current) return;
    const bounds = ref.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  const anchorClassName = `magnetic-cta inline-flex min-h-12 items-center justify-center gap-3 bg-gold px-6 py-3 text-sm font-bold text-black hover:bg-gold-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`;
  const linkTarget = href.startsWith("#") && pathname !== "/" ? `/${href}` : href;

  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link
        ref={ref}
        to={linkTarget}
        onPointerMove={move}
        onPointerLeave={reset}
        className={anchorClassName}
      >
        {children}
      </Link>
    );
  }

  return (
    <a
      ref={ref}
      href={href}
      onPointerMove={move}
      onPointerLeave={reset}
      className={anchorClassName}
    >
      {children}
    </a>
  );
};
