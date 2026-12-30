import "server-only";

const REQUEST_TIMEOUT_MS = 5_000;

type PublicApiOptions<T> = {
  endpoint: string;
  validate: (data: unknown) => data is T;
};

export async function fetchPublicApi<T>({
  endpoint,
  validate,
}: PublicApiOptions<T>): Promise<T> {
  const backendApiUrl = process.env.BACKEND_API_URL;

  if (!backendApiUrl) {
    throw new Error("Public API configuration is unavailable.");
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  try {
    const response = await fetch(
      `${backendApiUrl.replace(/\/$/, "")}${endpoint}`,
      {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      throw new Error(
        `Public API request failed with status ${response.status}.`,
      );
    }

    const data: unknown = await response.json();

    if (!validate(data)) {
      throw new Error("Public API returned an invalid response.");
    }

    return data;
  } catch (error) {
    console.error(
      `[Public API] Request failed for ${endpoint}:`,
      error instanceof Error ? error.message : "Unknown error",
    );

    throw new Error("Public API request failed.");
  } finally {
    clearTimeout(timeout);
  }
}