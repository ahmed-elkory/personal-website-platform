export interface AuthResponse {
  authenticated: boolean;
  email: string;
  role: string;
}

export interface LoginResponse {
  authenticated: boolean;
}

export interface CsrfResponse {
  headerName: string;
  token: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

export interface MessageSubmissionResponse {
  message: string;
}

export interface PublicExperience {
  id: number;
  titleEn: string;
  companyEn: string;
  companyUrl: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  achievementsEn: string | null;
  achievementsAr: string | null;
  technologies: string[];
  titleAr: string | null;
  companyAr: string | null;
}


export interface AdminExperienceResponse {
  id: number;
  titleEn: string;
  titleAr: string;
  companyEn: string;
  companyAr: string;
  companyUrl: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  achievementsEn: string | null;
  achievementsAr: string | null;
  displayOrder: number;
  technologies: string[];
}

export interface ExperienceCreateUpdateRequest {
  titleEn: string;
  titleAr: string;
  companyEn: string;
  companyAr: string;
  companyUrl: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  achievementsEn: string | null;
  achievementsAr: string | null;
  displayOrder: number;
  technologies: string[];
}


export type ProjectStatusApi =
  | "COMPLETED"
  | "IN_PROGRESS"
  | "PLANNED";

export interface PublicProject {
  title: string;
  titleAr: string | null;
  slug: string;
  category: string | null;
  categoryAr: string | null;
  description: string;
  descriptionAr: string | null;
  problemSolved: string | null;
  problemSolvedAr: string | null;
  architectureStrategy: string | null;
  architectureStrategyAr: string | null;
  repositoryUrl: string | null;
  demoUrl: string | null;
  imageUrl: string | null;
  status: ProjectStatusApi;
  featured: boolean;
  technologies: string[];
}


export interface PublicContact {
  email: string;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  xUrl: string | null;
  formHeadlineAccentEn: string | null;
  formHeadlineAccentAr: string | null;
  formHeadlineEn: string | null;
  formHeadlineAr: string | null;
  formDescriptionEn: string | null;
  formDescriptionAr: string | null;
}



export interface PublicProfile {
  fullNameEn: string | null;
  fullNameAr: string | null;

  eyebrowEn: string | null;
  eyebrowAr: string | null;

  headlineEn: string | null;
  headlineAr: string | null;

  bioEn: string | null;
  bioAr: string | null;

  editorialHeadlineEn: string | null;
  editorialHeadlineAr: string | null;

  philosophyEn: string | null;
  philosophyAr: string | null;

  primaryCtaLabelEn: string | null;
  primaryCtaLabelAr: string | null;
  primaryCtaTarget: string | null;

  resumeLabelEn: string | null;
  resumeLabelAr: string | null;
  resumeFilePath: string | null;

  profileImagePath: string | null;
}

export interface AdminProjectResponse {
  id: number;

  title: string;
  titleAr: string | null;

  slug: string;

  category: string | null;
  categoryAr: string | null;

  description: string;
  descriptionAr: string | null;

  problemSolved: string | null;
  problemSolvedAr: string | null;

  architectureStrategy: string | null;
  architectureStrategyAr: string | null;

  repositoryUrl: string | null;
  demoUrl: string | null;
  imageUrl: string | null;

  status: ProjectStatusApi;

  featured: boolean;
  published: boolean;

  displayOrder: number;

  technologies: string[];
}

export interface ProjectCreateUpdateRequest {
  title: string;
  titleAr: string | null;

  slug: string;

  category: string | null;
  categoryAr: string | null;

  description: string;
  descriptionAr: string | null;

  problemSolved: string | null;
  problemSolvedAr: string | null;

  architectureStrategy: string | null;
  architectureStrategyAr: string | null;

  repositoryUrl: string | null;
  demoUrl: string | null;
  imageUrl: string | null;

  status: ProjectStatusApi;

  featured: boolean;
  published: boolean;

  displayOrder: number;

  technologies: string[];
}

export interface AdminContactResponse {
  email: string;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  xUrl: string | null;

  formHeadlineEn: string | null;
  formHeadlineAr: string | null;
  formHeadlineAccentEn: string | null;
  formHeadlineAccentAr: string | null;

  formDescriptionEn: string | null;
  formDescriptionAr: string | null;
}

export interface ContactUpdateRequest {
  email: string;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  xUrl: string | null;

  formHeadlineEn: string;
  formHeadlineAr: string;
  formHeadlineAccentEn: string | null;
  formHeadlineAccentAr: string | null;

  formDescriptionEn: string;
  formDescriptionAr: string;
}


export interface AdminProfileResponse {
  fullNameEn: string | null;
  fullNameAr: string | null;

  eyebrowEn: string | null;
  eyebrowAr: string | null;

  headlineEn: string | null;
  headlineAr: string | null;

  bioEn: string | null;
  bioAr: string | null;

  editorialHeadlineEn: string | null;
  editorialHeadlineAr: string | null;

  philosophyEn: string | null;
  philosophyAr: string | null;

  primaryCtaLabelEn: string | null;
  primaryCtaLabelAr: string | null;
  primaryCtaTarget: string | null;

  resumeLabelEn: string | null;
  resumeLabelAr: string | null;
  resumeFilePath: string | null;

  profileImagePath: string | null;
}

export interface AdminProfileUpdateRequest {
  fullNameEn: string;
  fullNameAr: string | null;

  eyebrowEn: string | null;
  eyebrowAr: string | null;

  headlineEn: string;
  headlineAr: string | null;

  bioEn: string | null;
  bioAr: string | null;

  editorialHeadlineEn: string | null;
  editorialHeadlineAr: string | null;

  philosophyEn: string | null;
  philosophyAr: string | null;

  primaryCtaLabelEn: string | null;
  primaryCtaLabelAr: string | null;
  primaryCtaTarget: string | null;

  resumeLabelEn: string | null;
  resumeLabelAr: string | null;
  resumeFilePath: string | null;

  profileImagePath: string | null;
}

export type ContactMessageStatus =
  | "UNREAD"
  | "READ"
  | "ARCHIVED"
  | "TRASHED";

export interface AdminMessageResponse {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MessageStatusUpdateRequest {
  status: ContactMessageStatus;
}
