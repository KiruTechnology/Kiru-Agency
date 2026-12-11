import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

type TiltCardProps = {
  as?: "article" | "div";
  className: string;
  children: ReactNode;
};

export const TiltCard = ({ as: Element = "div", className, children }: TiltCardProps) => {
  const updatePointerPosition = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty("--card-glow-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--card-glow-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--card-tilt-x", `${(0.5 - y) * 5}deg`);
    event.currentTarget.style.setProperty("--card-tilt-y", `${(x - 0.5) * 5}deg`);
  };

  const resetPointerPosition = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--card-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--card-tilt-y", "0deg");
  };

  return (
    <Element
      className={`tilt-card ${className}`}
      onPointerMove={updatePointerPosition}
      onPointerLeave={resetPointerPosition}
    >
      {children}
    </Element>
  );
};
