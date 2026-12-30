import "server-only";

import { fallbackProjects } from "./fallbacks/projects";
import { fetchPublicApi } from "./public-api";
import { isPublicProjectArray } from "./validators";
import type { PublicProject } from "./types";

export async function getPublicProjects(): Promise<PublicProject[]> {
  try {
    return await fetchPublicApi<PublicProject[]>({
      endpoint: "/api/public/projects",
      validate: isPublicProjectArray,
    });
  } catch {
    console.warn(
      "[Public API] Using fallback project data.",
    );

    return fallbackProjects;
  }
}