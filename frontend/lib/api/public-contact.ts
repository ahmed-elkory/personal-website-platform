import "server-only";

import { fallbackContact } from "./fallbacks/contact";
import { fetchPublicApi } from "./public-api";
import { isPublicContact } from "./validators";
import type { PublicContact } from "./types";
import { cache } from "react";

export const getPublicContact = cache(
  async (): Promise<PublicContact> => {
    try {
      return await fetchPublicApi<PublicContact>({
        endpoint: "/api/public/contact",
        validate: isPublicContact,
      });
    } catch {
      console.warn("[Public API] Using fallback contact data.");
      return fallbackContact;
    }
  },
);