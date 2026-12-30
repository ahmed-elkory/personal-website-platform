import "server-only";

import { fallbackExperiences } from "./fallbacks/experiences";
import { fetchPublicApi } from "./public-api";
import { isPublicExperienceArray } from "./validators";
import type { PublicExperience } from "./types";

export async function getPublicExperiences(): Promise<PublicExperience[]> {
  try {
    return await fetchPublicApi<PublicExperience[]>({
      endpoint: "/api/public/experience",
      validate: isPublicExperienceArray,
    });
  } catch {
    console.warn(
      "[Public API] Using fallback experience data.",
    );

    return fallbackExperiences;
  }
}