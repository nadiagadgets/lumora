import { describe, expect, it, vi } from "vitest";
import { assertAdminRole } from "./admin-access";

describe("admin account authorization", () => {
  it("allows only a verified admin role", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await expect(assertAdminRole({ rpc }, "admin-account")).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-account", _role: "admin" });
  });
  it("rejects a signed-in account without admin permission", async () => {
    await expect(assertAdminRole({ rpc: vi.fn().mockResolvedValue({ data: false, error: null }) }, "viewer")).rejects.toThrow("এডমিন অনুমতি নেই");
  });
  it("fails closed when role verification fails", async () => {
    await expect(assertAdminRole({ rpc: vi.fn().mockResolvedValue({ data: true, error: new Error("unavailable") }) }, "viewer")).rejects.toThrow("যাচাই করা যায়নি");
  });
});