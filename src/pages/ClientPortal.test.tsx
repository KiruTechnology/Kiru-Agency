import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ClientPortal from "./ClientPortal";

const { loadClientPortal, createClientPortalRequest, createClientMeetingRequest, user } = vi.hoisted(() => ({
  loadClientPortal: vi.fn(),
  createClientPortalRequest: vi.fn(),
  createClientMeetingRequest: vi.fn(),
  user: { id: "client-user", email: "client@example.test" },
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user,
    clientId: "client-1",
    signOut: vi.fn(),
  }),
}));

vi.mock("@/lib/workspaceData", () => ({
  loadClientPortal,
  createClientPortalRequest,
  createClientMeetingRequest,
  workspaceErrorMessage: (error: unknown) => error instanceof Error ? error.message : "Request failed",
}));

const portal = {
  client: { company: "Northstar" },
  projects: [{
    id: "project-1",
    clientId: "client-1",
    name: "Care platform",
    client: "Northstar",
    description: "Patient onboarding",
    status: "active",
    progress: 35,
    dueDate: null,
  }],
  requests: [],
  meetings: [],
};

function renderPortal() {
  return render(<MemoryRouter><ClientPortal /></MemoryRouter>);
}

describe("ClientPortal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadClientPortal.mockResolvedValue(portal);
    createClientPortalRequest.mockResolvedValue({});
    createClientMeetingRequest.mockResolvedValue({});
  });

  it("creates a feature request for the selected linked project", async () => {
    renderPortal();
    await screen.findByRole("heading", { name: "Care platform" });
    fireEvent.change(screen.getByLabelText("Request title"), { target: { value: "Export report" } });
    fireEvent.change(screen.getByLabelText("Details"), { target: { value: "Add CSV export." } });
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));

    await waitFor(() => expect(createClientPortalRequest).toHaveBeenCalledWith(
      "project-1",
      "client-user",
      { title: "Export report", description: "Add CSV export." },
    ));
  });

  it("creates a future meeting request with the selected duration", async () => {
    renderPortal();
    await screen.findByRole("heading", { name: "Care platform" });
    const requestedAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
    fireEvent.change(screen.getByLabelText("Requested time"), { target: { value: requestedAt } });
    fireEvent.change(screen.getByLabelText("Duration"), { target: { value: "45" } });
    fireEvent.change(screen.getByLabelText("Note (optional)"), { target: { value: "Review milestone." } });
    fireEvent.click(screen.getByRole("button", { name: "Request meeting" }));

    await waitFor(() => expect(createClientMeetingRequest).toHaveBeenCalledWith(
      "project-1",
      "client-user",
      { requestedAt, durationMinutes: 45, message: "Review milestone." },
    ));
  });
});
