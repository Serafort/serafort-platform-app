import { describe, it, expect } from "vitest";
import {
  API_ENDPOINTS,
  API_QUERY_KEYS,
  ENDPOINTS,
  QUERY_KEYS,
} from "./endpoints";

function collectLeafValues(value: unknown, acc: unknown[] = []): unknown[] {
  if (typeof value === "string" || typeof value === "function") {
    acc.push(value);
    return acc;
  }
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      collectLeafValues(child, acc);
    }
  }
  return acc;
}

function collectQueryKeys(value: unknown, acc: unknown[] = []): unknown[] {
  if (Array.isArray(value)) {
    acc.push(value);
    return acc;
  }
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      collectQueryKeys(child, acc);
    }
  }
  return acc;
}

describe("API_ENDPOINTS registry", () => {
  it("exposes the ENDPOINTS alias pointing at the same object", () => {
    expect(ENDPOINTS).toBe(API_ENDPOINTS);
    expect(QUERY_KEYS).toBe(API_QUERY_KEYS);
  });

  it("keeps every string path as a well-formed absolute path", () => {
    const strings = collectLeafValues(API_ENDPOINTS).filter(
      (v): v is string => typeof v === "string",
    );
    expect(strings.length).toBeGreaterThan(0);

    for (const path of strings) {
      expect(path, `path "${path}" should start with "/"`).toMatch(/^\//);
      expect(
        path,
        `path "${path}" should not contain a double slash`,
      ).not.toContain("//");
      if (path !== "/") {
        expect(path, `path "${path}" should not end with a slash`).not.toMatch(
          /\/$/,
        );
      }
    }
  });

  it("keeps every dynamic builder producing a well-formed path", () => {
    const fns = collectLeafValues(API_ENDPOINTS).filter(
      (v): v is (...a: unknown[]) => unknown => typeof v === "function",
    );
    expect(fns.length).toBeGreaterThan(0);

    for (const fn of fns) {
      const placeholders = Array.from({ length: fn.length }, (_, i) => i);
      const path = fn(...placeholders) as string;
      expect(typeof path).toBe("string");
      expect(path).toMatch(/^\//);
      expect(path).not.toContain("//");
      expect(path).not.toMatch(/\/$/);
    }
  });

  it("keeps every query key as a non-empty array of strings", () => {
    const keys = collectQueryKeys(API_QUERY_KEYS);
    expect(keys.length).toBeGreaterThan(0);

    for (const key of keys) {
      expect(Array.isArray(key)).toBe(true);
      expect((key as unknown[]).length).toBeGreaterThan(0);
      for (const part of key as string[]) {
        expect(typeof part).toBe("string");
      }
    }
  });

  describe("admin registry additions", () => {
    it("exposes the ssf history endpoint", () => {
      expect(ENDPOINTS.admin.ssf.history).toBe("/api/v1/admin/ssf/history");
    });
  });
});

describe("token-only verify-email / reset-password links", () => {
  it("verifyEmail without a search string is the bare POST route (token goes in the body)", () => {
    expect(API_ENDPOINTS.auth.verifyEmail()).toBe(
      "/api/auth/verification/email/verify",
    );
    // The deprecated signed link still forwards its query string verbatim.
    expect(API_ENDPOINTS.auth.verifyEmail("?email=a&signature=b")).toBe(
      "/api/auth/verification/email/verify?email=a&signature=b",
    );
  });

  it("never puts a token or an address in the verify-token / reset URLs", () => {
    expect(API_ENDPOINTS.auth.verifyResetToken).toBe(
      "/api/auth/reset-password/verify-token",
    );
    expect(API_ENDPOINTS.auth.resetPassword).toBe("/api/auth/reset-password");
  });
});

