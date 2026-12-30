import { apiRequest } from "./browser-api";
import type {
  AdminContactResponse,
  ContactUpdateRequest,
} from "./types";

export interface AdminContact {
  email: string;
  location: string;
  github: string;
  linkedin: string;
  x: string;
  formHeadline: string;
  formHeadlineAr: string;
  formHeadlineAccent: string;
  formHeadlineAccentAr: string;
  formDescription: string;
  formDescriptionAr: string;
}

function mapAdminContact(
  response: AdminContactResponse,
): AdminContact {
  return {
    email: response.email,
    location: response.location ?? "",
    github: response.githubUrl ?? "",
    linkedin: response.linkedinUrl ?? "",
    x: response.xUrl ?? "",
    formHeadline: response.formHeadlineEn ?? "",
    formHeadlineAr: response.formHeadlineAr ?? "",
    formDescription: response.formDescriptionEn ?? "",
    formDescriptionAr: response.formDescriptionAr ?? "",
    formHeadlineAccent:
      response.formHeadlineAccentEn ?? "",
    formHeadlineAccentAr:
      response.formHeadlineAccentAr ?? "",
  };
}

function mapContactRequest(
  contact: AdminContact,
): ContactUpdateRequest {
  return {
    email: contact.email.trim(),
    location: contact.location.trim() || null,
    githubUrl: contact.github.trim() || null,
    linkedinUrl: contact.linkedin.trim() || null,
    xUrl: contact.x.trim() || null,
    formHeadlineEn: contact.formHeadline,
    formHeadlineAr: contact.formHeadlineAr,
    formDescriptionEn: contact.formDescription,
    formDescriptionAr: contact.formDescriptionAr,
    formHeadlineAccentEn:
      contact.formHeadlineAccent.trim() || null,
    formHeadlineAccentAr:
      contact.formHeadlineAccentAr.trim() || null,
  };
}

export async function getAdminContact(): Promise<AdminContact> {
  const response = await apiRequest<AdminContactResponse>(
    "/admin/contact",
  );

  return mapAdminContact(response);
}

export async function updateAdminContact(
  contact: AdminContact,
): Promise<AdminContact> {
  const response = await apiRequest<AdminContactResponse>(
    "/admin/contact",
    {
      method: "PUT",
      body: mapContactRequest(contact),
    },
  );

  return mapAdminContact(response);
}
