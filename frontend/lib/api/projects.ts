import { apiRequest } from "./browser-api";
import type {
  AdminProjectResponse,
  ProjectCreateUpdateRequest,
  ProjectStatusApi,
} from "./types";

export type ProjectStatus = "completed" | "in-progress" | "planned";

export interface AdminProject {
  id: number;
  title: string;
  titleAr: string;
  slug: string;
  category: string;
  categoryAr: string;
  description: string;
  descriptionAr: string;
  problemSolved: string;
  problemSolvedAr: string;
  architectureStrategy: string;
  architectureStrategyAr: string;
  repositoryUrl: string;
  demoUrl: string;
  imageUrl: string;
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  order: number;
  technologies: string[];
}



function toFrontendStatus(status: ProjectStatusApi): ProjectStatus {
  switch (status) {
    case "COMPLETED":
      return "completed";
    case "IN_PROGRESS":
      return "in-progress";
    case "PLANNED":
      return "planned";
  }
}

function toBackendStatus(status: ProjectStatus): ProjectStatusApi {
  switch (status) {
    case "completed":
      return "COMPLETED";
    case "in-progress":
      return "IN_PROGRESS";
    case "planned":
      return "PLANNED";
  }
}

function mapAdminProject(
  response: AdminProjectResponse,
): AdminProject {
  return {
    id: response.id,
    title: response.title,
    titleAr: response.titleAr ?? "",
    slug: response.slug,
    category: response.category ?? "",
    categoryAr: response.categoryAr ?? "",
    description: response.description,
    descriptionAr: response.descriptionAr ?? "",
    problemSolved: response.problemSolved ?? "",
    problemSolvedAr: response.problemSolvedAr ?? "",
    architectureStrategy: response.architectureStrategy ?? "",
    architectureStrategyAr: response.architectureStrategyAr ?? "",
    repositoryUrl: response.repositoryUrl ?? "",
    demoUrl: response.demoUrl ?? "",
    imageUrl: response.imageUrl ?? "",
    status: toFrontendStatus(response.status),
    featured: response.featured,
    published: response.published,
    order: response.displayOrder + 1,
    technologies: response.technologies,
  };
}

function mapProjectRequest(
  project: Omit<AdminProject, "id">,
): ProjectCreateUpdateRequest {
  return {
    title: project.title,
    titleAr: project.titleAr || null,
    slug: project.slug,
    category: project.category || null,
    categoryAr: project.categoryAr || null,
    description: project.description,
    descriptionAr: project.descriptionAr || null,
    problemSolved: project.problemSolved || null,
    problemSolvedAr: project.problemSolvedAr || null,
    architectureStrategy: project.architectureStrategy || null,
    architectureStrategyAr: project.architectureStrategyAr || null,
    repositoryUrl: project.repositoryUrl || null,
    demoUrl: project.demoUrl || null,
    imageUrl: project.imageUrl || null,
    status: toBackendStatus(project.status),
    featured: project.featured,
    published: project.published,
    displayOrder: Math.max(0, project.order - 1),
    technologies: project.technologies,
  };
}

export async function getAdminProjects(): Promise<AdminProject[]> {
  const response = await apiRequest<AdminProjectResponse[]>(
    "/admin/projects",
  );

  return response.map(mapAdminProject);
}

export async function getAdminProject(
  id: number,
): Promise<AdminProject> {
  const response = await apiRequest<AdminProjectResponse>(
    `/admin/projects/${id}`,
  );

  return mapAdminProject(response);
}

export async function createProject(
  project: Omit<AdminProject, "id">,
): Promise<AdminProject> {
  const response = await apiRequest<AdminProjectResponse>(
    "/admin/projects",
    {
      method: "POST",
      body: mapProjectRequest(project),
    },
  );

  return mapAdminProject(response);
}

export async function updateProject(
  id: number,
  project: Omit<AdminProject, "id">,
): Promise<AdminProject> {
  const response = await apiRequest<AdminProjectResponse>(
    `/admin/projects/${id}`,
    {
      method: "PUT",
      body: mapProjectRequest(project),
    },
  );

  return mapAdminProject(response);
}

export async function deleteProject(id: number): Promise<void> {
  await apiRequest<void>(`/admin/projects/${id}`, {
    method: "DELETE",
  });
}

export async function reorderProjects(
  projectIds: number[],
): Promise<AdminProject[]> {
  const response = await apiRequest<AdminProjectResponse[]>(
    "/admin/projects/reorder",
    {
      method: "PUT",
      body: { projectIds },
    },
  );

  return response.map(mapAdminProject);
}