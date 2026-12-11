import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useActiveSection } from "@/hooks/useActiveSection";

const animationFrames: FrameRequestCallback[] = [];

const ActiveSectionProbe = () => {
  const activeSection = useActiveSection(["privacy-0", "privacy-1"]);
  return <output data-testid="active-section">{activeSection ?? "none"}</output>;
};

const sectionBounds = (top: number, bottom: number) => ({
  top,
  bottom,
  left: 0,
  right: 100,
  width: 100,
  height: bottom - top,
  x: 0,
  y: top,
  toJSON: () => ({}),
}) as DOMRect;

describe("useActiveSection", () => {
  beforeEach(() => {
    animationFrames.length = 0;
    Object.defineProperty(window, "requestAnimationFrame", {
      configurable: true,
      value: (callback: FrameRequestCallback) => {
        animationFrames.push(callback);
        return animationFrames.length;
      },
    });
    Object.defineProperty(window, "cancelAnimationFrame", {
      configurable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("tracks the section crossing the reading line as the page scrolls", async () => {
    const { container } = render(
      <>
        <ActiveSectionProbe />
        <article id="privacy-0" />
        <article id="privacy-1" />
      </>,
    );
    const firstSection = container.querySelector("#privacy-0");
    const secondSection = container.querySelector("#privacy-1");
    if (!firstSection || !secondSection) throw new Error("Test sections were not rendered.");

    vi.spyOn(firstSection, "getBoundingClientRect").mockReturnValue(sectionBounds(100, 400));
    vi.spyOn(secondSection, "getBoundingClientRect").mockReturnValue(sectionBounds(500, 800));

    const flushFrames = async () => {
      await act(async () => {
        while (animationFrames.length > 0) animationFrames.shift()?.(0);
      });
    };

    await flushFrames();
    expect(screen.getByTestId("active-section")).toHaveTextContent("privacy-0");

    vi.mocked(firstSection.getBoundingClientRect).mockReturnValue(sectionBounds(-400, 100));
    vi.mocked(secondSection.getBoundingClientRect).mockReturnValue(sectionBounds(200, 500));
    window.dispatchEvent(new Event("scroll"));
    await flushFrames();

    expect(screen.getByTestId("active-section")).toHaveTextContent("privacy-1");
  });
});
