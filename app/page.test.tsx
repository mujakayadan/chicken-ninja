import { fireEvent, render, screen } from "@testing-library/react";
import Home from "./page";

describe("Home", () => {
  it("shows the stored best and mute toggle", () => {
    localStorage.setItem("chicken-best", "235");
    render(<Home />);
    expect(screen.getByRole("heading").textContent).toBe("Chicken Ninja");
    expect(screen.getByText("235")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Mute sound"));
    expect(screen.getByLabelText("Enable sound")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  });
});
