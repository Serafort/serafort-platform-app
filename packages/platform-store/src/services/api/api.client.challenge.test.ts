import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiClient, setGlobalNotificationHandler } from "./api.client";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const challengeBody = {
  success: false,
  message: "Additional verification is required to sign in right now.",
  code: "CHALLENGE_REQUIRED",
  challenge: {
    challenge: `1893456000.${"ab".repeat(12)}.18.${"cd".repeat(32)}`,
    algorithm: "sha256-leading-zero-bits",
    difficulty: 18,
    expiresAt: "2030-01-01T00:00:00.000Z",
  },
};

/**
 * While the backend sees a distributed password guess it answers an unfamiliar sign-in with 428
 * `CHALLENGE_REQUIRED`. The sign-in service answers that by solving it and repeating the request, so the
 * user must not be shown a warning for it. Any other refusal still is one.
 */
describe("428 login challenges", () => {
  const notifications = vi.fn();
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    notifications.mockReset();
    setGlobalNotificationHandler(notifications);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("raises no notification, and the error still carries the challenge", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(428, challengeBody));

    const error = await apiClient.post("/api/v1/auth/login", {}).catch((e) => e);

    expect(error.status).toBe(428);
    expect(error.response.data.challenge.difficulty).toBe(18);
    expect(notifications).not.toHaveBeenCalled();
  });

  it("still warns about a 428 that is not a login challenge", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(428, { message: "If-Match header required" }));

    await apiClient.post("/api/v1/anything", {}).catch(() => undefined);

    expect(notifications).toHaveBeenCalledTimes(1);
  });

  it("still warns when sign-in is shed with a 429", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(429, { message: "Sign-in is busy. Please retry in a few seconds." }),
    );

    await apiClient.post("/api/v1/auth/login", {}).catch(() => undefined);

    expect(notifications).toHaveBeenCalledTimes(1);
  });
});
