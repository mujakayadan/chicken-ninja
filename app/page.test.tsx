import { fireEvent, render, screen } from "@testing-library/react";
import { Game } from "./game";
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
  it("shows only device scores in the static build", () => {
    render(<Game />);
    fireEvent.click(screen.getByRole("button", { name: "Leaderboard" }));
    expect(screen.getByRole("button", { name: "This device" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Global" })).toBeNull();
  });

  it("offers global scores in the hosted build", () => {
    render(<Home />);
    fireEvent.click(screen.getByRole("button", { name: "Leaderboard" }));
    expect(screen.getByRole("button", { name: "Global" })).toBeTruthy();
  });
});
