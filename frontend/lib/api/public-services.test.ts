import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchPublicApi } from "./public-api";

import { getPublicExperiences } from "./experiences";
import { getPublicProjects } from "./public-projects";
import { getPublicContact } from "./public-contact";

import { fallbackExperiences } from "./fallbacks/experiences";
import { fallbackProjects } from "./fallbacks/projects";
import { fallbackContact } from "./fallbacks/contact";

import type {
  PublicContact,
  PublicExperience,
  PublicProject,
} from "./types";

vi.mock("./public-api", () => ({
  fetchPublicApi: vi.fn(),
}));

const mockedFetchPublicApi = vi.mocked(fetchPublicApi);

function mockApiSuccess<T>(data: T) {
  mockedFetchPublicApi.mockImplementationOnce(
    async () => data as never,
  );
}

describe("getPublicExperiences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("returns backend experiences when the API succeeds", async () => {
    const backendData: PublicExperience[] = [
      {
        ...fallbackExperiences[0],
        id: 999,
        titleEn: "Backend Experience",
      },
    ];

    mockApiSuccess(backendData);

    const result = await getPublicExperiences();

    expect(result).toEqual(backendData);

    expect(mockedFetchPublicApi).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "/api/public/experience",
        validate: expect.any(Function),
      }),
    );

    expect(console.warn).not.toHaveBeenCalled();
  });

  it("returns fallback experiences when the API fails", async () => {
    mockedFetchPublicApi.mockRejectedValueOnce(
      new Error("Backend unavailable"),
    );

    const result = await getPublicExperiences();

    expect(result).toBe(fallbackExperiences);

    expect(console.warn).toHaveBeenCalledWith(
      "[Public API] Using fallback experience data.",
    );
  });
});

describe("getPublicProjects", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("returns backend projects when the API succeeds", async () => {
    const backendData: PublicProject[] = [
      {
        ...fallbackProjects[0],
        title: "Backend Project",
        slug: "backend-project",
      },
    ];

    mockApiSuccess(backendData);

    const result = await getPublicProjects();

    expect(result).toEqual(backendData);

    expect(mockedFetchPublicApi).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "/api/public/projects",
        validate: expect.any(Function),
      }),
    );

    expect(console.warn).not.toHaveBeenCalled();
  });

  it("returns fallback projects when the API fails", async () => {
    mockedFetchPublicApi.mockRejectedValueOnce(
      new Error("Backend unavailable"),
    );

    const result = await getPublicProjects();

    expect(result).toBe(fallbackProjects);

    expect(console.warn).toHaveBeenCalledWith(
      "[Public API] Using fallback project data.",
    );
  });
});

describe("getPublicContact", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("returns backend contact data when the API succeeds", async () => {
    const backendData: PublicContact = {
      ...fallbackContact,
      email: "backend@example.com",
    };

    mockApiSuccess(backendData);

    const result = await getPublicContact();

    expect(result).toEqual(backendData);

    expect(mockedFetchPublicApi).toHaveBeenCalledWith(
      expect.objectContaining({
        endpoint: "/api/public/contact",
        validate: expect.any(Function),
      }),
    );

    expect(console.warn).not.toHaveBeenCalled();
  });

  it("returns fallback contact data when the API fails", async () => {
    mockedFetchPublicApi.mockRejectedValueOnce(
      new Error("Backend unavailable"),
    );

    const result = await getPublicContact();

    expect(result).toBe(fallbackContact);

    expect(console.warn).toHaveBeenCalledWith(
      "[Public API] Using fallback contact data.",
    );
  });
});