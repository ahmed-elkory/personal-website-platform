import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchPublicApi } from "./public-api";

const VALID_DATA = {
  message: "API is working",
};

const validateResponse = (
  data: unknown,
): data is typeof VALID_DATA => {
  return (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  );
};

describe("fetchPublicApi", () => {
  const originalBackendUrl = process.env.BACKEND_API_URL;

  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env.BACKEND_API_URL = "http://localhost:8080";

    fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    if (originalBackendUrl === undefined) {
      delete process.env.BACKEND_API_URL;
    } else {
      process.env.BACKEND_API_URL = originalBackendUrl;
    }

    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("returns validated data from a successful response", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(VALID_DATA), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    const result = await fetchPublicApi({
      endpoint: "/api/test",
      validate: validateResponse,
    });

    expect(result).toEqual(VALID_DATA);
  });

  it("uses the expected request configuration", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(VALID_DATA), {
        status: 200,
      }),
    );

    await fetchPublicApi({
      endpoint: "/api/test",
      validate: validateResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe("http://localhost:8080/api/test");
    expect(options.method).toBe("GET");
    expect(options.cache).toBe("no-store");
    expect(options.headers).toEqual({
      Accept: "application/json",
    });
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("removes a trailing slash from the backend URL", async () => {
    process.env.BACKEND_API_URL = "http://localhost:8080/";

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(VALID_DATA), {
        status: 200,
      }),
    );

    await fetchPublicApi({
      endpoint: "/api/test",
      validate: validateResponse,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/api/test",
      expect.any(Object),
    );
  });

  it("throws a configuration error when the backend URL is missing", async () => {
    delete process.env.BACKEND_API_URL;

    await expect(
      fetchPublicApi({
        endpoint: "/api/test",
        validate: validateResponse,
      }),
    ).rejects.toThrow("Public API configuration is unavailable.");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([404, 500, 503])(
    "throws a controlled error when the backend returns HTTP %i",
    async (status) => {
      fetchMock.mockResolvedValue(
        new Response(null, { status }),
      );

      await expect(
        fetchPublicApi({
          endpoint: "/api/test",
          validate: validateResponse,
        }),
      ).rejects.toThrow("Public API request failed.");

      expect(console.error).toHaveBeenCalled();
    },
  );

  it("throws a controlled error when the network request fails", async () => {
    fetchMock.mockRejectedValue(new Error("Network unavailable"));

    await expect(
      fetchPublicApi({
        endpoint: "/api/test",
        validate: validateResponse,
      }),
    ).rejects.toThrow("Public API request failed.");

    expect(console.error).toHaveBeenCalled();
  });

  it("throws a controlled error when the response contains invalid JSON", async () => {
    const response = {
      ok: true,
      json: vi.fn().mockRejectedValue(new SyntaxError("Invalid JSON")),
    };

    fetchMock.mockResolvedValue(response);

    await expect(
      fetchPublicApi({
        endpoint: "/api/test",
        validate: validateResponse,
      }),
    ).rejects.toThrow("Public API request failed.");
  });

  it("throws a controlled error when the response structure is invalid", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          unexpected: "Invalid response",
        }),
        { status: 200 },
      ),
    );

    await expect(
      fetchPublicApi({
        endpoint: "/api/test",
        validate: validateResponse,
      }),
    ).rejects.toThrow("Public API request failed.");
  });

 it("aborts the request after the configured timeout", async () => {
  vi.useFakeTimers();

  fetchMock.mockImplementation(
    (_url: string, options: RequestInit) => {
      return new Promise((_, reject) => {
        options.signal?.addEventListener("abort", () => {
          reject(new Error("Request aborted"));
        });
      });
    },
  );

  const request = fetchPublicApi({
    endpoint: "/api/test",
    validate: validateResponse,
  });

  // Attach the rejection handler immediately.
  const rejectionAssertion = expect(request).rejects.toThrow(
    "Public API request failed.",
  );

  await vi.advanceTimersByTimeAsync(5_000);

  await rejectionAssertion;

  expect(console.error).toHaveBeenCalled();
});
});