import type {
  PublicContact,
  PublicExperience,
  PublicProfile,
  PublicProject,
  ProjectStatusApi,
} from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isProjectStatus(value: unknown): value is ProjectStatusApi {
  return (
    value === "COMPLETED" ||
    value === "IN_PROGRESS" ||
    value === "PLANNED"
  );
}

// Public Experience

export function isPublicExperience(
  value: unknown,
): value is PublicExperience {
  if (!isRecord(value)) return false;

  return (
    isNumber(value.id) &&
    isString(value.titleEn) &&
    isNullableString(value.titleAr) &&
    isString(value.companyEn) &&
    isNullableString(value.companyAr) &&
    isNullableString(value.companyUrl) &&
    isString(value.startDate) &&
    isNullableString(value.endDate) &&
    isBoolean(value.current) &&
    isNullableString(value.achievementsEn) &&
    isNullableString(value.achievementsAr) &&
    isStringArray(value.technologies)
  );
}

export function isPublicExperienceArray(
  value: unknown,
): value is PublicExperience[] {
  return Array.isArray(value) && value.every(isPublicExperience);
}

// Public Project

export function isPublicProject(
  value: unknown,
): value is PublicProject {
  if (!isRecord(value)) return false;

  return (
    isString(value.title) &&
    isNullableString(value.titleAr) &&
    isString(value.slug) &&
    isNullableString(value.category) &&
    isNullableString(value.categoryAr) &&
    isString(value.description) &&
    isNullableString(value.descriptionAr) &&
    isNullableString(value.problemSolved) &&
    isNullableString(value.problemSolvedAr) &&
    isNullableString(value.architectureStrategy) &&
    isNullableString(value.architectureStrategyAr) &&
    isNullableString(value.repositoryUrl) &&
    isNullableString(value.demoUrl) &&
    isNullableString(value.imageUrl) &&
    isProjectStatus(value.status) &&
    isBoolean(value.featured) &&
    isStringArray(value.technologies)
  );
}

export function isPublicProjectArray(
  value: unknown,
): value is PublicProject[] {
  return Array.isArray(value) && value.every(isPublicProject);
}

// Public Contact

export function isPublicContact(
  value: unknown,
): value is PublicContact {
  if (!isRecord(value)) return false;

  return (
    isString(value.email) &&
    isNullableString(value.location) &&
    isNullableString(value.githubUrl) &&
    isNullableString(value.linkedinUrl) &&
    isNullableString(value.xUrl) &&
    isNullableString(value.formHeadlineEn) &&
    isNullableString(value.formHeadlineAr) &&
    isNullableString(value.formDescriptionEn) &&
    isNullableString(value.formDescriptionAr) &&
    isNullableString(value.formHeadlineAccentEn) &&
    isNullableString(value.formHeadlineAccentAr)
  );
}


// Public Profile

export function isPublicProfile(
  value: unknown,
): value is PublicProfile {
  if (!isRecord(value)) return false;

  return (
    isNullableString(value.fullNameEn) &&
    isNullableString(value.fullNameAr) &&
    isNullableString(value.eyebrowEn) &&
    isNullableString(value.eyebrowAr) &&
    isNullableString(value.headlineEn) &&
    isNullableString(value.headlineAr) &&
    isNullableString(value.bioEn) &&
    isNullableString(value.bioAr) &&
    isNullableString(value.editorialHeadlineEn) &&
    isNullableString(value.editorialHeadlineAr) &&
    isNullableString(value.philosophyEn) &&
    isNullableString(value.philosophyAr) &&
    isNullableString(value.primaryCtaLabelEn) &&
    isNullableString(value.primaryCtaLabelAr) &&
    isNullableString(value.primaryCtaTarget) &&
    isNullableString(value.resumeLabelEn) &&
    isNullableString(value.resumeLabelAr) &&
    isNullableString(value.resumeFilePath) &&
    isNullableString(value.profileImagePath)
  );
}