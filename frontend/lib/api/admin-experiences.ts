import { apiRequest } from "./browser-api";
import type {
  AdminExperienceResponse,
  ExperienceCreateUpdateRequest,
} from "./types";

export interface AdminExperience {
  id: number;
  title: {
    en: string;
    ar: string;
  };
  company: {
    en: string;
    ar: string;
  };
  companyUrl: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  achievements: {
    en: string;
    ar: string;
  };
  technologies: string[];
  order: number;
}

function mapAdminExperience(
  response: AdminExperienceResponse,
): AdminExperience {
  return {
    id: response.id,
    title: {
      en: response.titleEn,
      ar: response.titleAr,
    },
    company: {
      en: response.companyEn,
      ar: response.companyAr,
    },
    companyUrl: response.companyUrl ?? "",
    startDate: response.startDate,
    endDate: response.endDate ?? "",
    isCurrent: response.current,
    achievements: {
      en: response.achievementsEn ?? "",
      ar: response.achievementsAr ?? "",
    },
    technologies: response.technologies,
    order: response.displayOrder,
  };
}

function mapExperienceRequest(
  experience: Omit<AdminExperience, "id">,
): ExperienceCreateUpdateRequest {
  return {
    titleEn: experience.title.en,
    titleAr: experience.title.ar,
    companyEn: experience.company.en,
    companyAr: experience.company.ar,
    companyUrl: experience.companyUrl || null,
    startDate: experience.startDate,
    endDate: experience.endDate || null,
    current: experience.isCurrent,
    achievementsEn: experience.achievements.en || null,
    achievementsAr: experience.achievements.ar || null,
    displayOrder: experience.order,
    technologies: experience.technologies,
  };
}

export async function getAdminExperiences(): Promise<AdminExperience[]> {
  const response = await apiRequest<AdminExperienceResponse[]>(
    "/admin/experiences",
  );

  return response.map(mapAdminExperience);
}

export async function getAdminExperience(
  id: number,
): Promise<AdminExperience> {
  const response = await apiRequest<AdminExperienceResponse>(
    `/admin/experiences/${id}`,
  );

  return mapAdminExperience(response);
}

export async function createExperience(
  experience: Omit<AdminExperience, "id">,
): Promise<AdminExperience> {
  const response = await apiRequest<AdminExperienceResponse>(
    "/admin/experiences",
    {
      method: "POST",
      body: mapExperienceRequest(experience),
    },
  );

  return mapAdminExperience(response);
}

export async function updateExperience(
  id: number,
  experience: Omit<AdminExperience, "id">,
): Promise<AdminExperience> {
  const response = await apiRequest<AdminExperienceResponse>(
    `/admin/experiences/${id}`,
    {
      method: "PUT",
      body: mapExperienceRequest(experience),
    },
  );

  return mapAdminExperience(response);
}

export async function deleteExperience(id: number): Promise<void> {
  await apiRequest<void>(`/admin/experiences/${id}`, {
    method: "DELETE",
  });
}