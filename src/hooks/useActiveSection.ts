import { useEffect, useState } from "react";

export const useActiveSection = (sectionIds: readonly string[]) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sectionKey = sectionIds.join("|");

  useEffect(() => {
    const ids = sectionKey ? sectionKey.split("|") : [];
    let frame = 0;

    const updateActiveSection = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const readingLine = Math.min(window.innerHeight * 0.32, 260);
        let currentId: string | null = null;

        ids.forEach((id) => {
          const section = document.getElementById(id);
          if (section) {
            const bounds = section.getBoundingClientRect();
            if (bounds.top <= readingLine && bounds.bottom > readingLine) currentId = id;
          }
        });

        setActiveId((previousId) => previousId === currentId ? previousId : currentId);
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [sectionKey]);

  return activeId;
};
