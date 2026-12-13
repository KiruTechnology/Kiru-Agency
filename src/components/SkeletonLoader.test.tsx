import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkeletonLoader } from "./SkeletonLoader";

describe("SkeletonLoader", () => {
  it("announces custom loading text for page-level content", () => {
    render(<SkeletonLoader label="Loading the dashboard" />);

    const status = screen.getByRole("status", { name: "Loading the dashboard" });
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("Loading the dashboard")).not.toBeNull();
    expect(status.querySelector("svg")).not.toBeNull();
    expect(status.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    const logoBackdrop = Array.from(status.querySelectorAll("div")).find((element) =>
      element.classList.contains("bg-background/90"),
    );
    expect(logoBackdrop?.classList.contains("w-fit")).toBe(true);
    expect(logoBackdrop?.classList.contains("w-full")).toBe(false);
  });

  it("renders a compact table placeholder with the requested number of rows", () => {
    render(<SkeletonLoader label="Loading clients" size="compact" layout="table" rows={3} />);

    const status = screen.getByRole("status", { name: "Loading clients" });
    expect(status.querySelectorAll(".grid.grid-cols-4").length).toBe(3);
  });

  it("renders a scalable, inline logo loader when requested", () => {
    render(
      <SkeletonLoader
        label="Getting your data"
        size="compact"
        showLogo
        logoSize="md"
      />,
    );

    const status = screen.getByRole("status", { name: "Getting your data" });
    expect(status.className.includes("fixed")).toBe(false);
    expect(status.querySelector("svg")?.classList.contains("h-12")).toBe(true);
    expect(screen.getByText("Getting your data")).not.toBeNull();
  });
});
