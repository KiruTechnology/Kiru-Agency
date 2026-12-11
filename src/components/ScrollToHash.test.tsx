import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollToHash } from "@/components/ScrollToHash";
import { MagneticButton } from "@/components/site/MagneticButton";

describe("hash navigation", () => {
  const animationFrames: FrameRequestCallback[] = [];
  const scrollIntoView = vi.fn();

  beforeEach(() => {
    animationFrames.length = 0;
    scrollIntoView.mockClear();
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
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("scrolls to a home-page CTA target after navigating from another route", async () => {
    render(
      <MemoryRouter initialEntries={["/services"]}>
        <ScrollToHash />
        <Routes>
          <Route
            path="/services"
            element={<MagneticButton href="/#contact">Start a project</MagneticButton>}
          />
          <Route path="/" element={<section id="contact">Contact</section>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Start a project" }));

    await act(async () => {
      while (animationFrames.length > 0) {
        animationFrames.shift()?.(0);
      }
    });

    expect(screen.getByText("Contact")).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });
});
