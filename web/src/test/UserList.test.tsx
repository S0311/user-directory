import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import UserList from "../UserList";

vi.mock("../api", () => ({
  getUsers: vi.fn(),
}));

import { getUsers } from "../api";

describe("UserList", () => {
  beforeEach(() => {
    vi.mocked(getUsers).mockReset();
  });

  it("renders users returned by the API", async () => {
    vi.mocked(getUsers).mockResolvedValue([
      {
        id: 1,
        name: "Alex Morgan",
        age: 28,
        city: "Seattle",
        state: "Washington",
        pincode: "98101",
      },
    ]);

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Alex Morgan")).toBeInTheDocument();
    expect(screen.getByText("28")).toBeInTheDocument();
    expect(screen.getByText("Seattle")).toBeInTheDocument();
    expect(screen.getByText("Washington")).toBeInTheDocument();
    expect(screen.getByText("98101")).toBeInTheDocument();
  });

  it("renders the empty state when no users exist", async () => {
    vi.mocked(getUsers).mockResolvedValue([]);

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>,
    );

    expect(await screen.findByText("No people yet")).toBeInTheDocument();
  });

  it("renders an API error and retry button", async () => {
    vi.mocked(getUsers).mockRejectedValue(new Error("Unable to load users."));

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Couldn’t load the directory")).toBeInTheDocument();
    expect(screen.getByText("Unable to load users.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
