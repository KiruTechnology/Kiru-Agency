import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Account from "./Account";

const { updateUser, user } = vi.hoisted(() => ({
  updateUser: vi.fn(),
  user: { id: "user-1", email: "user@example.test" },
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user,
    role: null,
    clientId: "client-1",
    accessError: null,
    loading: false,
  }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          single: async () => ({
            data: {
              full_name: "Test User",
              username: "test-user",
              job_title: "",
              timezone: "UTC",
            },
            error: null,
          }),
        }),
      }),
    }),
    auth: { updateUser },
  },
}));

describe("Account", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateUser.mockResolvedValue({ error: null });
  });

  it("includes the current password when updating the password", async () => {
    render(<MemoryRouter><Account /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Current password"), { target: { value: "old-password" } });
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "new-password" } });
    fireEvent.change(screen.getByLabelText("Confirm new password"), { target: { value: "new-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({
      current_password: "old-password",
      password: "new-password",
    }));
    expect(await screen.findByText("Password updated.")).toBeInTheDocument();
  });
});
