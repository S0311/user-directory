import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AddUser from "../AddUser";

vi.mock("../api", () => ({
  createUser: vi.fn(),
}));

import { createUser } from "../api";

describe("AddUser", () => {
  beforeEach(() => {
    vi.mocked(createUser).mockReset();
  });

  it("submits a valid user and navigates to the list", async () => {
    vi.mocked(createUser).mockResolvedValue({
      id: 1,
      name: "Alex Morgan",
      age: 28,
      city: "Seattle",
      state: "Washington",
      pincode: "98101",
    });
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/users/new"]}>
        <Routes>
          <Route path="/users/new" element={<AddUser />} />
          <Route path="/users" element={<div>People list page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/full name/i), "Alex Morgan");
    await user.type(screen.getByLabelText(/age/i), "28");
    await user.type(screen.getByLabelText(/city/i), "Seattle");
    await user.type(screen.getByLabelText(/state/i), "Washington");
    await user.type(screen.getByLabelText(/pincode/i), "98101");
    await user.click(screen.getByRole("button", { name: /save person/i }));

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith({
        name: "Alex Morgan",
        age: 28,
        city: "Seattle",
        state: "Washington",
        pincode: "98101",
      });
    });
    expect(await screen.findByText("People list page")).toBeInTheDocument();
  });

  it("shows validation errors and does not call the API", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/users/new"]}>
        <AddUser />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /save person/i }));

    expect(await screen.findByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Age is required.")).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
  });
});
