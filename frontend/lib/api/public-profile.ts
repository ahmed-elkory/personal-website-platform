import "server-only";

import { cache } from "react";
import { fetchPublicApi } from "./public-api";
import { isPublicProfile } from "./validators";
import type { PublicProfile } from "./types";

export const getPublicProfile = cache(
  async (): Promise<PublicProfile | null> => {
    try {
      return await fetchPublicApi<PublicProfile>({
        endpoint: "/api/public/profile",
        validate: isPublicProfile,
      });
    } catch {
      console.warn("[Public API] Using translation fallback for profile.");
      return null;
    }
  },
);