import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.fn();
const put = vi.fn();

vi.mock("@serafort/platform-core", () => ({
  apiClient: {
    get: (...args: unknown[]) => get(...args),
    put: (...args: unknown[]) => put(...args),
    post: vi.fn(),
  },
}));

import { ThemeService } from "./theme.service";

describe("ThemeService organization targeting", () => {
  beforeEach(() => {
    get.mockReset().mockResolvedValue({ data: {} });
    put.mockReset().mockResolvedValue({ data: {} });
  });

  // "current" and "default" stand for "this session's organization". Sent as orgId they name a tenant that
  // does not exist, and the backend answers 404 TENANT_NOT_FOUND to the whole request.
  it.each(["current", "default", undefined, ""])(
    "does not send %j as an organization",
    async (organizationId) => {
      await ThemeService.getTenantTheme(organizationId);

      const [url, options] = get.mock.calls[0];
      expect(url).toBe("/api/v1/themes/tenant");
      expect(options.headers).not.toHaveProperty("x-organization-id");
    },
  );

  it("sends a real organization id as the query and the header", async () => {
    await ThemeService.getTenantTheme("3f2b8c1e-0000-4000-8000-000000000001");

    const [url, options] = get.mock.calls[0];
    expect(url).toBe(
      "/api/v1/themes/tenant?orgId=3f2b8c1e-0000-4000-8000-000000000001",
    );
    expect(options.headers["x-organization-id"]).toBe(
      "3f2b8c1e-0000-4000-8000-000000000001",
    );
  });

  it("applies the same rule when saving", async () => {
    await ThemeService.saveTenantTheme({ themeConfig: {} } as never, "current");

    expect(put.mock.calls[0][0]).toBe("/api/v1/themes/tenant");
  });
});
