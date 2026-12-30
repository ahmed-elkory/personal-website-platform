import { describe, expect, it } from "vitest";

import {
  isPublicContact,
  isPublicExperience,
  isPublicExperienceArray,
  isPublicProfile,
  isPublicProject,
  isPublicProjectArray,
} from "./validators";



// Valid response fixtures

const validExperience = {
  id: 1,
  titleEn: "Software Engineer",
  titleAr: "مهندس برمجيات",
  companyEn: "Technology Company",
  companyAr: "شركة تقنية",
  companyUrl: "https://example.com",
  startDate: "2024-01",
  endDate: null,
  current: true,
  achievementsEn: "Developed software applications.",
  achievementsAr: "تطوير تطبيقات برمجية",
  technologies: ["Java", "Spring Boot", "React"],
};

const validProject = {
  title: "My Portfolio",
  titleAr: "معرض أعمالي",
  slug: "my-portfolio",
  category: "Web Development",
  categoryAr: "تطوير الويب",
  description: "A personal portfolio website.",
  descriptionAr: "موقع شخصي لعرض الأعمال",
  problemSolved: null,
  problemSolvedAr: null,
  architectureStrategy: null,
  architectureStrategyAr: null,
  repositoryUrl: "https://github.com/example/project",
  demoUrl: null,
  imageUrl: null,
  status: "COMPLETED",
  featured: true,
  technologies: ["Next.js", "TypeScript"],
};

const validContact = {
  email: "contact@example.com",
  location: "Nouakchott",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://linkedin.com/in/example",
  xUrl: null,
  formHeadlineEn: "Let's work together",
  formHeadlineAr: "لنعمل معاً",
  formDescriptionEn: "Get in touch.",
  formDescriptionAr: "تواصل معي",
  formHeadlineAccentEn: null,
  formHeadlineAccentAr: null,
};

const validProfile = {
  fullNameEn: "Jane Developer",
  fullNameAr: "جين المطور",
  eyebrowEn: "Software Engineer",
  eyebrowAr: "مهندس برمجيات",
  headlineEn: "Software Engineer & Software Architect",
  headlineAr: "مهندس برمجيات ومهندس معماري للأنظمة",
  bioEn: "Backend-focused software engineer.",
  bioAr: "مهندس برمجيات متخصص في الأنظمة الخلفية.",
  editorialHeadlineEn: "Engineering with Purpose",
  editorialHeadlineAr: "الهندسة بهدف",
  philosophyEn: "Simplicity and reliability matter.",
  philosophyAr: "البساطة والموثوقية أساس العمل.",
  primaryCtaLabelEn: "View Projects",
  primaryCtaLabelAr: "عرض المشاريع",
  primaryCtaTarget: "#projects",
  resumeLabelEn: "Download CV",
  resumeLabelAr: "تحميل السيرة الذاتية",
  resumeFilePath: "/cv/resume.pdf",
  profileImagePath: null,
};

// Public Experience tests

describe("isPublicExperience", () => {
  it("accepts a valid experience", () => {
    expect(isPublicExperience(validExperience)).toBe(true);
  });

  it("accepts nullable fields", () => {
    const experience = {
      ...validExperience,
      companyUrl: null,
      endDate: null,
      achievementsEn: null,
      achievementsAr: null,
    };

    expect(isPublicExperience(experience)).toBe(true);
  });

  it("rejects a missing required field", () => {
    const { titleEn, ...experience } = validExperience;

    expect(isPublicExperience(experience)).toBe(false);
  });

  it("rejects an invalid ID", () => {
    expect(
      isPublicExperience({
        ...validExperience,
        id: "1",
      }),
    ).toBe(false);
  });

  it("rejects a non-finite ID", () => {
    expect(
      isPublicExperience({
        ...validExperience,
        id: Number.POSITIVE_INFINITY,
      }),
    ).toBe(false);
  });

  it("rejects an invalid technologies field", () => {
    expect(
      isPublicExperience({
        ...validExperience,
        technologies: ["Java", 123],
      }),
    ).toBe(false);
  });

  it("rejects null instead of an object", () => {
    expect(isPublicExperience(null)).toBe(false);
  });
});

describe("isPublicExperienceArray", () => {
  it("accepts an array of valid experiences", () => {
    expect(isPublicExperienceArray([validExperience])).toBe(true);
  });

  it("accepts an empty array", () => {
    expect(isPublicExperienceArray([])).toBe(true);
  });

  it("rejects an array containing an invalid experience", () => {
    expect(
      isPublicExperienceArray([
        validExperience,
        { ...validExperience, id: "invalid" },
      ]),
    ).toBe(false);
  });

  it("rejects a non-array value", () => {
    expect(isPublicExperienceArray(validExperience)).toBe(false);
  });
});

// Public Project tests

describe("isPublicProject", () => {
  it("accepts a valid project", () => {
    expect(isPublicProject(validProject)).toBe(true);
  });

  it("accepts nullable fields", () => {
    const project = {
      ...validProject,
      titleAr: null,
      category: null,
      categoryAr: null,
      descriptionAr: null,
      problemSolved: null,
      problemSolvedAr: null,
      architectureStrategy: null,
      architectureStrategyAr: null,
      repositoryUrl: null,
      demoUrl: null,
      imageUrl: null,
    };

    expect(isPublicProject(project)).toBe(true);
  });

  it.each(["COMPLETED", "IN_PROGRESS", "PLANNED"])(
    "accepts project status %s",
    (status) => {
      expect(
        isPublicProject({
          ...validProject,
          status,
        }),
      ).toBe(true);
    },
  );

  it("rejects an invalid project status", () => {
    expect(
      isPublicProject({
        ...validProject,
        status: "CANCELLED",
      }),
    ).toBe(false);
  });

  it("rejects a missing required field", () => {
    const { slug, ...project } = validProject;

    expect(isPublicProject(project)).toBe(false);
  });

  it("rejects an invalid featured value", () => {
    expect(
      isPublicProject({
        ...validProject,
        featured: "true",
      }),
    ).toBe(false);
  });

  it("rejects an invalid technologies field", () => {
    expect(
      isPublicProject({
        ...validProject,
        technologies: "Next.js",
      }),
    ).toBe(false);
  });

  it("rejects null instead of an object", () => {
    expect(isPublicProject(null)).toBe(false);
  });
});

describe("isPublicProjectArray", () => {
  it("accepts an array of valid projects", () => {
    expect(isPublicProjectArray([validProject])).toBe(true);
  });

  it("accepts an empty array", () => {
    expect(isPublicProjectArray([])).toBe(true);
  });

  it("rejects an array containing an invalid project", () => {
    expect(
      isPublicProjectArray([
        validProject,
        { ...validProject, status: "INVALID" },
      ]),
    ).toBe(false);
  });

  it("rejects a non-array value", () => {
    expect(isPublicProjectArray(validProject)).toBe(false);
  });
});

// Public Contact tests

describe("isPublicContact", () => {
  it("accepts a valid contact response", () => {
    expect(isPublicContact(validContact)).toBe(true);
  });

  it("accepts nullable fields", () => {
    const contact = {
      ...validContact,
      location: null,
      githubUrl: null,
      linkedinUrl: null,
      xUrl: null,
      formHeadlineAccentEn: null,
      formHeadlineAccentAr: null,
    };

    expect(isPublicContact(contact)).toBe(true);
  });

  it("rejects a missing required field", () => {
    const { email, ...contact } = validContact;

    expect(isPublicContact(contact)).toBe(false);
  });

  it("rejects an invalid email type", () => {
    expect(
      isPublicContact({
        ...validContact,
        email: 123,
      }),
    ).toBe(false);
  });

  it("rejects an invalid nullable field", () => {
    expect(
      isPublicContact({
        ...validContact,
        githubUrl: false,
      }),
    ).toBe(false);
  });

  it("rejects null instead of an object", () => {
    expect(isPublicContact(null)).toBe(false);
  });
});

// Public Profile tests

describe("isPublicProfile", () => {
  it("accepts a valid profile response", () => {
    expect(isPublicProfile(validProfile)).toBe(true);
  });

  it("accepts null for all nullable fields", () => {
    const profile = Object.fromEntries(
      Object.keys(validProfile).map((key) => [key, null]),
    );

    expect(isPublicProfile(profile)).toBe(true);
  });

  it("rejects a missing field", () => {
    const { fullNameEn, ...profile } = validProfile;

    expect(isPublicProfile(profile)).toBe(false);
  });

  it("rejects an invalid field type", () => {
    expect(
      isPublicProfile({
        ...validProfile,
        headlineEn: 123,
      }),
    ).toBe(false);
  });

  it("rejects null instead of an object", () => {
    expect(isPublicProfile(null)).toBe(false);
  });
});