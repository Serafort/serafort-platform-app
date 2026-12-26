// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { TenantThemeConfig } from "@serafort/theme";

/**
 * The app mounts one ThemeEditor for everybody, as a closed drawer. Its fetch of the server's theme used to run
 * on every page load, including for a visitor with no session, where the route (it needs one) answered 401 and
 * the failure started a token refresh that could not succeed. It must fetch only when the editor is open.
 */
const useTenantTheme = vi.hoisted(() => vi.fn((..._args: unknown[]) => ({ data: undefined })));

vi.mock("../hooks/useThemeQuery", () => ({
  useTenantTheme,
  useUpdateTenantTheme: () => ({ mutateAsync: vi.fn(), mutate: vi.fn(), isPending: false }),
}));

import { ThemeEditor } from "./ThemeEditor";

const lastOptions = () => {
  const calls = useTenantTheme.mock.calls;
  return calls[calls.length - 1][1] as { enabled?: boolean };
};

describe("ThemeEditor: when it asks the server for the theme", () => {
  afterEach(() => {
    cleanup();
    useTenantTheme.mockClear();
  });

  it("does not, while the drawer is closed (which is how every visitor sees it)", () => {
    render(<ThemeEditor asDrawer open={false} />);
    expect(useTenantTheme).toHaveBeenCalled();
    for (const call of useTenantTheme.mock.calls) {
      expect((call[1] as { enabled?: boolean }).enabled).toBe(false);
    }
  });

  it("does, once it is open", () => {
    const view = render(<ThemeEditor asDrawer open={false} />);
    expect(lastOptions().enabled).toBe(false);
    view.rerender(<ThemeEditor asDrawer open />);
    expect(lastOptions().enabled).toBe(true);
  });

  it("never, when it is given the theme to edit", () => {
    const initialTheme = { name: "Given" } as unknown as TenantThemeConfig;
    render(<ThemeEditor asDrawer open initialTheme={initialTheme} />);
    expect(lastOptions().enabled).toBe(false);
  });
});
