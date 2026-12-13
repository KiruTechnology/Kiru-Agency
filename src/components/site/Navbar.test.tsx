import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import { Navbar } from "./Navbar";
import { useAuth } from "@/hooks/useAuth";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/hooks/useActiveSection", () => ({
  useActiveSection: () => null,
}));

const mockUser = { id: "user-1" } as User;

const renderNavbar = () => render(
  <MemoryRouter>
    <Navbar />
  </MemoryRouter>,
);

describe("Navbar dashboard link", () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReset();
  });

  it("shows Dashboard for a signed-in staff member and links to the admin workspace", () => {
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: mockUser,
      role: "admin",
      clientId: null,
      accessError: null,
      loading: false,
      signOut: vi.fn(),
    });

    renderNavbar();

    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/admin");
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows Dashboard in the mobile menu for a signed-in client", () => {
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: mockUser,
      role: null,
      clientId: "client-1",
      accessError: null,
      loading: false,
      signOut: vi.fn(),
    });

    renderNavbar();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    const dashboardLinks = screen.getAllByRole("link", { name: "Dashboard" });
    expect(dashboardLinks).toHaveLength(2);
    dashboardLinks.forEach((link) => expect(link).toHaveAttribute("href", "/client"));
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("keeps the sign-in link for signed-out visitors", () => {
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: null,
      role: null,
      clientId: null,
      accessError: null,
      loading: false,
      signOut: vi.fn(),
    });

    renderNavbar();

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth");
  });
});
