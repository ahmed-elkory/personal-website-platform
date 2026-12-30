import { describe, expect, it } from "vitest";

import {
  mapFormToProfileRequest,
  type AdminProfileFormValues,
} from "./admin-profile";

const savedValues: AdminProfileFormValues = {
  fullName: {
    en: "Jane Developer",
    ar: "جين المطور",
  },
  eyebrow: {
    en: "Software Engineer",
    ar: "مهندس برمجيات",
  },
  headline: {
    en: "Software Engineer",
    ar: "مهندس برمجيات",
  },
  bio: {
    en: "My introduction",
    ar: "نبذة عني",
  },
  editorialHeadline: {
    en: "Engineering with Purpose",
    ar: "الهندسة بهدف",
  },
  philosophy: {
    en: "My engineering philosophy",
    ar: "فلسفتي الهندسية",
  },
  primaryCtaLabel: {
    en: "View Projects",
    ar: "عرض المشاريع",
  },
  primaryCtaTarget: "#projects",
  resumeLabel: {
    en: "Download CV",
    ar: "تحميل السيرة الذاتية",
  },
  resumeFilePath: "/cv/resume.pdf",
  profileImagePath: "/images/profile/default-avatar.svg",
};

describe("mapFormToProfileRequest", () => {
  it("should send null for unchanged optional fields", () => {
    const request = mapFormToProfileRequest(
      structuredClone(savedValues),
      savedValues,
    );

    expect(request.fullNameEn).toBe("Jane Developer");
    expect(request.headlineEn).toBe("Software Engineer");

    expect(request.fullNameAr).toBeNull();
    expect(request.eyebrowEn).toBeNull();
    expect(request.bioEn).toBeNull();
    expect(request.editorialHeadlineEn).toBeNull();
    expect(request.philosophyEn).toBeNull();
    expect(request.primaryCtaLabelEn).toBeNull();
    expect(request.primaryCtaTarget).toBeNull();
    expect(request.resumeFilePath).toBeNull();
    expect(request.profileImagePath).toBeNull();
  });

  it("should send updated values for modified fields", () => {
    const currentValues = structuredClone(savedValues);

    currentValues.bio.en = "Updated introduction";
    currentValues.eyebrow.en = "Backend Software Engineer";

    const request = mapFormToProfileRequest(
      currentValues,
      savedValues,
    );

    expect(request.bioEn).toBe("Updated introduction");
    expect(request.eyebrowEn).toBe("Backend Software Engineer");

    expect(request.philosophyEn).toBeNull();
  });

  it("should send empty strings when optional fields are intentionally cleared", () => {
    const currentValues = structuredClone(savedValues);

    currentValues.bio.en = "";
    currentValues.philosophy.ar = "";

    const request = mapFormToProfileRequest(
      currentValues,
      savedValues,
    );

    expect(request.bioEn).toBe("");
    expect(request.philosophyAr).toBe("");
  });

  it("should preserve the required hidden headline", () => {
    const currentValues = structuredClone(savedValues);

    currentValues.bio.en = "Updated introduction";

    const request = mapFormToProfileRequest(
      currentValues,
      savedValues,
    );

    expect(request.headlineEn).toBe("Software Engineer");
  });
});