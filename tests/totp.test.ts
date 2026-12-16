import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({}) }));
vi.mock("next/navigation", () => ({ redirect: () => {} }));
vi.mock("@/lib/db", () => ({ db: () => ({}), now: () => "" }));
vi.mock("@/lib/catalog", () => ({ APP_MODE: "demo" }));

describe("TOTP (RFC 6238)", () => {
  it("komt overeen met de RFC-testvector", async () => {
    const { totp } = await import("@/lib/auth");
    // Secret "12345678901234567890" in base32; T = 59 s → 287082 (laatste 6 cijfers van 94287082)
    expect(totp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", 59_000)).toBe("287082");
  });
});
