import { render, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
import { SiteFooter } from "./SiteFooter";

afterEach(() => { cleanup(); navigate.mockClear(); });
describe("disabled hidden admin entrance", () => {
  it("does not navigate to admin after seven corner clicks", () => {
    const { getByText } = render(<SiteFooter />);
    for (let i = 0; i < 7; i++) fireEvent.click(getByText("© ২০২৬"));
    expect(navigate).not.toHaveBeenCalled();
  });
});