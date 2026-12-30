import { apiRequest } from "./browser-api";

import type {
  AdminProfileResponse,
  AdminProfileUpdateRequest,
} from "./types";

export interface LocalizedValue {
  en: string;
  ar: string;
}

export interface AdminProfileFormValues {
  fullName: LocalizedValue;
  eyebrow: LocalizedValue;
  headline: LocalizedValue;
  bio: LocalizedValue;
  editorialHeadline: LocalizedValue;
  philosophy: LocalizedValue;
  primaryCtaLabel: LocalizedValue;

  primaryCtaTarget: string;

  resumeLabel: LocalizedValue;
  resumeFilePath: string;
  profileImagePath: string;
}

export function mapProfileResponseToForm(
  response: AdminProfileResponse,
): AdminProfileFormValues {
  return {
    fullName: {
      en: response.fullNameEn ?? "",
      ar: response.fullNameAr ?? "",
    },
    eyebrow: {
      en: response.eyebrowEn ?? "",
      ar: response.eyebrowAr ?? "",
    },
    headline: {
      en: response.headlineEn ?? "",
      ar: response.headlineAr ?? "",
    },
    bio: {
      en: response.bioEn ?? "",
      ar: response.bioAr ?? "",
    },
    editorialHeadline: {
      en: response.editorialHeadlineEn ?? "",
      ar: response.editorialHeadlineAr ?? "",
    },
    philosophy: {
      en: response.philosophyEn ?? "",
      ar: response.philosophyAr ?? "",
    },
    primaryCtaLabel: {
      en: response.primaryCtaLabelEn ?? "",
      ar: response.primaryCtaLabelAr ?? "",
    },
    primaryCtaTarget: response.primaryCtaTarget ?? "",
    resumeLabel: {
      en: response.resumeLabelEn ?? "",
      ar: response.resumeLabelAr ?? "",
    },
    resumeFilePath: response.resumeFilePath ?? "",
    profileImagePath: response.profileImagePath ?? "",
  };
}

function getChangedValue(
  currentValue: string,
  savedValue: string,
): string | null {
  return currentValue === savedValue ? null : currentValue;
}

export function mapFormToProfileRequest(
  values: AdminProfileFormValues,
  savedValues: AdminProfileFormValues,
): AdminProfileUpdateRequest {
  return {
    // Required fields: always preserve their current values.
    fullNameEn: values.fullName.en,
    headlineEn: values.headline.en,

    // Optional localized fields.
    fullNameAr: getChangedValue(
      values.fullName.ar,
      savedValues.fullName.ar,
    ),
    eyebrowEn: getChangedValue(values.eyebrow.en, savedValues.eyebrow.en),
    eyebrowAr: getChangedValue(values.eyebrow.ar, savedValues.eyebrow.ar),
    headlineAr: getChangedValue(values.headline.ar, savedValues.headline.ar),
    bioEn: getChangedValue(values.bio.en, savedValues.bio.en),
    bioAr: getChangedValue(values.bio.ar, savedValues.bio.ar),
    editorialHeadlineEn: getChangedValue(
      values.editorialHeadline.en,
      savedValues.editorialHeadline.en,
    ),
    editorialHeadlineAr: getChangedValue(
      values.editorialHeadline.ar,
      savedValues.editorialHeadline.ar,
    ),
    philosophyEn: getChangedValue(
      values.philosophy.en,
      savedValues.philosophy.en,
    ),
    philosophyAr: getChangedValue(
      values.philosophy.ar,
      savedValues.philosophy.ar,
    ),
    primaryCtaLabelEn: getChangedValue(
      values.primaryCtaLabel.en,
      savedValues.primaryCtaLabel.en,
    ),
    primaryCtaLabelAr: getChangedValue(
      values.primaryCtaLabel.ar,
      savedValues.primaryCtaLabel.ar,
    ),

    // Optional shared fields.
    primaryCtaTarget: getChangedValue(
      values.primaryCtaTarget,
      savedValues.primaryCtaTarget,
    ),
    resumeLabelEn: getChangedValue(
      values.resumeLabel.en,
      savedValues.resumeLabel.en,
    ),
    resumeLabelAr: getChangedValue(
      values.resumeLabel.ar,
      savedValues.resumeLabel.ar,
    ),
    resumeFilePath: getChangedValue(
      values.resumeFilePath,
      savedValues.resumeFilePath,
    ),
    profileImagePath: getChangedValue(
      values.profileImagePath,
      savedValues.profileImagePath,
    ),
  };
}

export async function getAdminProfile(): Promise<AdminProfileResponse> {
  return apiRequest<AdminProfileResponse>("/admin/profile");
}

export async function updateAdminProfile(
  profile: AdminProfileUpdateRequest,
): Promise<AdminProfileResponse> {
  return apiRequest<AdminProfileResponse>("/admin/profile", {
    method: "PUT",
    body: profile,
  });
}


export async function uploadAdminResume(
  file: File,
): Promise<AdminProfileResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<AdminProfileResponse>("/admin/profile/resume", {
    method: "POST",
    body: formData,
  });
}

export async function uploadAdminProfileImage(
  file: File,
): Promise<AdminProfileResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<AdminProfileResponse>("/admin/profile/image", {
    method: "POST",
    body: formData,
  });
}
