import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  apiClient,
  isStepUpChallenge,
  onForbiddenError,
  setGlobalNotificationHandler,
} from "./api.client";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/**
 * An administrative change answers 403 with `MFA_REQUIRED` when it needs a fresh second factor. That is a
 * question for the user, not a refusal, so it must not raise "Access Denied" or a generic warning; the screen
 * that sent the request prompts for the code. A real permission refusal still does both.
 */
describe("403 step-up challenges", () => {
  const notifications = vi.fn();
  const forbidden = vi.fn();
  let fetchMock: ReturnType<typeof vi.fn>;
  let off: () => void;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    notifications.mockReset();
    forbidden.mockReset();
    setGlobalNotificationHandler(notifications);
    off = onForbiddenError(forbidden) as unknown as () => void;
  });

  afterEach(() => {
    off();
    vi.unstubAllGlobals();
  });

  it("recognises the two codes the backend sends, and nothing else", () => {
    expect(isStepUpChallenge({ code: "MFA_REQUIRED" })).toBe(true);
    expect(isStepUpChallenge({ code: "MFA_ENROLLMENT_REQUIRED" })).toBe(true);
    for (const other of [
      { code: "E_AUTHORIZATION_FAILURE" },
      { code: "E_IMPERSONATION_READ_ONLY" },
      { error: "MFA_REQUIRED" },
      { code: undefined },
      "MFA_REQUIRED",
      null,
      undefined,
      42,
    ]) {
      expect(isStepUpChallenge(other)).toBe(false);
    }
  });

  it("does not tell the user access is denied when a second factor is what is missing", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(403, {
        code: "MFA_REQUIRED",
        message: "Re-verify your second factor to perform this action.",
      }),
    );

    await expect(apiClient.delete("/api/v1/admin/sessions/s1")).rejects.toMatchObject({
      status: 403,
      response: { data: { code: "MFA_REQUIRED" } },
    });

    expect(forbidden).not.toHaveBeenCalled();
    expect(notifications).not.toHaveBeenCalled();
    // A challenge is answered by the caller, never retried by the client.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("still reports a genuine refusal as access denied", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(403, { code: "E_AUTHORIZATION_FAILURE", message: "Not allowed" }),
    );

    await expect(apiClient.delete("/api/v1/admin/sessions/s1")).rejects.toMatchObject({
      status: 403,
    });

    expect(forbidden).toHaveBeenCalledTimes(1);
    expect(notifications).toHaveBeenCalledTimes(1);
  });
});
