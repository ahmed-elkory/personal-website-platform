import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Container from "@/components/layout/Container";
import HeroAnimationController from "@/components/ui/HeroAnimationController";
import TechnologyAnimationController from "../ui/TechnologyAnimationController";
import CoreSkillsAnimationController from "../ui/CoreSkillsAnimationController";
import { getTranslations } from "@/lib/i18n/getTranslations";
import type { PublicProfile } from "@/lib/api/types";
import { getSafeProfileImagePath } from "@/lib/utils/profile-image";
import type { PublicContact } from "@/lib/api/types";

function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
    >
      {name}
    </span>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 fill-current"
      viewBox="0 0 24 24"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 fill-current"
      viewBox="0 0 24 24"
    >
      <path d="M19 0H5C2.239 0 0 2.239 0 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5V5c0-2.761-2.238-5-5-5zM7 19H4V8h3v11zM5.5 6.5a1.75 1.75 0 110-3.5 1.75 1.75 0 010 3.5zM20 19h-3v-5.604c0-3.368-4-3.113-4 0V19h-3V8h3v1.765c1.396-2.586 7-2.777 7 2.476V19z" />
    </svg>
  );
}

const technologies = [
  ["Java", "/icons/technologies/java.svg"],
  ["Spring Boot", "/icons/technologies/spring.svg"],
  ["React", "/icons/technologies/react.svg"],
  ["Flutter", "/icons/technologies/flutter.svg"],
  ["MySQL", "/icons/technologies/mysql.svg"],
  ["PostgreSQL", "/icons/technologies/postgresql.svg"],
  ["REST APIs", "/icons/technologies/REST-API.svg"],
  ["Docker", "/icons/technologies/docker.svg"],
  ["Git", "/icons/technologies/git.svg"],
];

const skills = [
  {
    icon: "dns",
    title: "Backend & API Development",
    items: [
      "RESTful APIs with Java & Spring Boot",
      "Layered backend architecture",
      "Validation & exception handling",
      "Maintainable service boundaries",
    ],
  },
  {
    icon: "database",
    title: "Database Engineering",
    items: [
      "MySQL & PostgreSQL",
      "Relational data modeling",
      "JPA / Hibernate integration",
      "Structured persistence layers",
    ],
  },
  {
    icon: "architecture",
    title: "System Architecture",
    items: [
      "Practical scalable architecture",
      "Maintainability & performance",
      "Clear system boundaries",
      "Reliability-focused decisions",
    ],
  },
  {
    icon: "cloud_sync",
    title: "DevOps & Delivery",
    items: [
      "Docker & Docker Compose",
      "Git & GitHub workflows",
      "GitHub Actions CI/CD",
      "Testing & deployment practices",
    ],
  },
];

const securitySkills = [
  "Spring Security & JWT authentication",
  "Role-based access control",
  "Testing, debugging & validation",
  "Performance optimization",
];

const projectFlow = [
  "User Registration",
  "Email Verification",
  "JWT Authentication",
  "Refresh Token",
  "Role-Based Access",
];

type HomeProps = {
  locale: "en" | "ar";
  profile: PublicProfile | null;
  contact: PublicContact;
};

export default function Home({ locale, profile, contact }: HomeProps) {
  const translations = getTranslations(locale);

  const profileEyebrow =
    (locale === "ar" ? profile?.eyebrowAr : profile?.eyebrowEn)?.trim() ||
    translations.home.hero.eyebrow;


  const profileBio =
    (locale === "ar" ? profile?.bioAr : profile?.bioEn)?.trim() ||
    translations.home.hero.description;



  const primaryCtaLabel =
    (locale === "ar"
      ? profile?.primaryCtaLabelAr
      : profile?.primaryCtaLabelEn
    )?.trim() || translations.home.hero.viewProjects;

  const resumeLabel =
    (locale === "ar"
      ? profile?.resumeLabelAr
      : profile?.resumeLabelEn
    )?.trim() || translations.home.hero.downloadCv;

  const primaryCtaTarget = profile?.primaryCtaTarget?.trim();
  const resumeFilePath = profile?.resumeFilePath?.trim();

  const safePrimaryCtaTarget =
    primaryCtaTarget &&
      (primaryCtaTarget.startsWith("#") ||
        (primaryCtaTarget.startsWith("/") &&
          !primaryCtaTarget.startsWith("//") &&
          !primaryCtaTarget.includes("\\")))
      ? primaryCtaTarget
      : "#projects";

  const safeResumeFilePath =
    resumeFilePath &&
      resumeFilePath.startsWith("/") &&
      !resumeFilePath.startsWith("//") &&
      !resumeFilePath.includes("\\")
      ? resumeFilePath
      : null;


  const safeProfileImagePath = getSafeProfileImagePath(
    profile?.profileImagePath,
  );

  const skillTranslations = [
    translations.home.skills.backend,
    translations.home.skills.database,
    translations.home.skills.architecture,
    translations.home.skills.devops,
  ];
  return (
    <div id="home" className="w-full scroll-mt-16 bg-surface-container-lowest">
      <HeroAnimationController />
      {/* HERO */}
      <section className="relative w-full overflow-hidden">
        {/* Background Auras */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary-fixed-dim/20 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-48 h-80 w-80 rounded-full bg-surface-variant/30 blur-3xl"
        />

        <Container className="relative pb-space-3xl pt-space-xl lg:pt-space-2xl">
          <div className="grid grid-cols-1 items-center gap-space-xl lg:grid-cols-12 lg:gap-space-2xl">
            {/* Hero Content — 7 Columns */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-7">
              {/* Eyebrow */}
              <div data-hero-animation="content" className="mb-space-md inline-flex animate-hero-fade-up items-center gap-space-xs rounded-DEFAULT bg-surface-container px-space-xs py-space-2xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-container" />

                <span className="font-label-eyebrow text-label-eyebrow font-semibold uppercase tracking-wider text-primary">
                  {profileEyebrow}
                </span>
              </div>

              {/* Hero Headline */}
              <h1
                data-hero-animation="content"
                className="animate-hero-fade-up [animation-delay:100ms] font-display-hero text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-on-surface lg:text-display-hero"
              >
                {translations.home.hero.title}{" "}
                <span className="inline-block text-primary-container">
                  {translations.home.hero.titleAccent}
                </span>{" "}
                {translations.home.hero.titleSuffix}
              </h1>

              {/* Hero Description */}
              <p data-hero-animation="content" className="animate-hero-fade-up [animation-delay:200ms] mb-space-xl mt-space-md max-w-xl font-body-lg text-body-lg leading-relaxed text-secondary">
                {profileBio}
              </p>

              {/* CTAs */}
              <div data-hero-animation="content" className="animate-hero-fade-up [animation-delay:300ms] mb-space-xl flex w-full flex-col items-stretch gap-space-sm sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href={safePrimaryCtaTarget}
                  className="inline-flex w-full justify-center items-center gap-space-xs rounded-lg bg-primary-container px-space-lg py-space-sm font-body-md font-medium text-on-primary shadow-sm transition-all duration-200 hover:bg-primary hover:shadow-md active:translate-y-0.5 sm:w-auto"
                >
                  <span>{primaryCtaLabel}</span>
                  <Icon name="arrow_downward" className="text-[18px]" />
                </Link>

                {safeResumeFilePath && (
                  <a
                    href={safeResumeFilePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full justify-center items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-lg py-space-sm font-body-md font-medium text-on-surface shadow-sm transition-all duration-200 hover:bg-surface-container-low hover:shadow active:translate-y-0.5 sm:w-auto"
                  >
                    <span>{resumeLabel}</span>
                    <Icon
                      name="download"
                      className="text-[18px] text-secondary"
                    />
                  </a>
                )}
              </div>

              {/* Social Links */}
              {(contact.githubUrl || contact.linkedinUrl || contact.email) && (
                <div
                  data-hero-animation="content"
                  className="animate-hero-fade-up [animation-delay:400ms] flex items-center gap-space-xs text-secondary"
                >
                  {contact.githubUrl && (
                    <a
                      aria-label="GitHub Profile"
                      href={contact.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-space-xs transition-colors hover:bg-surface-container hover:text-primary"
                    >
                      <GitHubIcon />
                    </a>
                  )}

                  {contact.linkedinUrl && (
                    <a
                      aria-label="LinkedIn Profile"
                      href={contact.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-space-xs transition-colors hover:bg-surface-container hover:text-primary"
                    >
                      <LinkedInIcon />
                    </a>
                  )}

                  {contact.email?.trim() && (
                    <a
                      aria-label="Email"
                      href={`mailto:${contact.email}`}
                      className="rounded-lg p-space-xs transition-colors hover:bg-surface-container hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-5 w-5 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                      </svg>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Portrait — 5 Columns */}
            <div data-hero-animation="portrait" className="order-1 animate-hero-portrait flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
              <div className="relative w-full max-w-xs lg:max-w-sm">
                {/* Portrait Glow */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary/10 via-primary-container/15 to-transparent opacity-75 blur-xl"
                />

                {/* Portrait Frame */}
                <div className="relative rounded-full bg-surface-container-low p-2.5 shadow-xl">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-full bg-surface-container">
                    <Image
                      src={safeProfileImagePath}
                      alt={
                        locale === "ar"
                          ? profile?.fullNameAr?.trim() ||
                          profile?.fullNameEn?.trim() ||
                          "الصورة الشخصية"
                          : profile?.fullNameEn?.trim() ||
                          profile?.fullNameAr?.trim() ||
                          "Profile photo"
                      }
                      fill
                      preload
                      sizes="(max-width: 1024px) 100vw, 384px"
                      className="object-cover"
                    />

                    {/* Engineering Telemetry */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl bg-inverse-surface/90 px-space-md py-space-sm text-inverse-on-surface shadow-lg backdrop-blur-md">
                      <div className="flex flex-col">
                        <span className="font-label-tech text-[10px] uppercase tracking-widest text-surface-variant/70">
                          {translations.home.hero.engineeringFocus}
                        </span>

                        <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-white">
                          {translations.home.hero.backend}
                        </span>
                      </div>

                      <span className="rounded-DEFAULT bg-white/10 px-space-xs py-1 font-label-tech text-[10px] text-white/90">
                        {translations.home.hero.javaSpring}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* TECHNOLOGY */}
      <section id="technology"
        className="w-full bg-surface-container-low py-space-xl">
        <TechnologyAnimationController />
        <Container>
          <div className="flex flex-col items-center">
            <span id="technology-trigger" data-tech-animation
              className="tech-eyebrow-reveal mb-space-lg font-label-eyebrow text-label-eyebrow uppercase tracking-widest text-secondary">
              {translations.home.technology.label}
            </span>

            <div className="flex w-full flex-wrap items-center justify-center gap-6 text-on-surface-variant sm:gap-8 md:gap-14">
              <div dir="ltr" data-tech-animation
                className="tech-marquee-reveal relative w-full overflow-hidden">
                <div className="animate-tech-marquee flex w-max">
                  {[0, 1].map((group) => (
                    <div
                      key={group}
                      aria-hidden={group === 1}
                      className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8 md:gap-12 md:pr-12"
                    >
                      {technologies.map(([name, icon]) => (
                        <div
                          key={`${group}-${name}`}
                          className="group flex shrink-0 items-center gap-2 text-on-surface-variant"
                        >
                          <img
                            src={icon}
                            alt=""
                            aria-hidden="true"
                            className="h-5 w-5 transition-transform duration-200 group-hover:scale-105"
                          />

                          <span className="font-label-tech text-label-tech font-semibold tracking-tight">
                            {name}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* CORE ENGINEERING SKILLS */}
      <section
        id="skills"
        className="w-full py-space-3xl lg:py-space-4xl"
      >
        <CoreSkillsAnimationController />
        <Container>
          <div data-skills-animation
            style={{ "--skills-delay": "0ms" } as CSSProperties}
            className="skills-reveal-hidden mb-space-2xl flex max-w-2xl flex-col items-start">
            <div className="mb-space-2xs inline-flex items-center gap-space-xs">
              <span className="h-2 w-2 rounded-full bg-primary-container" />

              <span className="font-label-eyebrow text-label-eyebrow uppercase text-primary">
                {translations.home.skills.eyebrow}
              </span>
            </div>

            <h2 className="font-headline-lg text-headline-lg font-bold tracking-tight text-on-surface">
              {translations.home.skills.title}
            </h2>

            <p className="mt-space-2xs font-body-md text-body-md leading-relaxed text-secondary">
              {translations.home.skills.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill, index) => {
              const translation = skillTranslations[index];

              return (
                <article
                  key={skill.title}
                  data-skills-animation
                  style={
                    {
                      "--skills-delay":
                        index === 0
                          ? "150ms"
                          : index === 1
                            ? "230ms"
                            : index === 2
                              ? "310ms"
                              : "390ms",
                    } as CSSProperties
                  }
                  className="skills-reveal-hidden group flex flex-col rounded-xl bg-surface-container-lowest p-space-xl shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="mb-space-md flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-primary-container transition-colors group-hover:bg-primary-container group-hover:text-on-primary">
                    <Icon name={skill.icon} className="text-[22px]" />
                  </div>

                  <h3 className="mb-space-sm font-headline-sm text-headline-sm font-semibold text-on-surface">
                    {translation.title}
                  </h3>

                  <ul className="flex flex-col gap-space-xs font-body-sm text-body-sm text-secondary">
                    {translation.items.map((item) => (
                      <li key={item} className="flex items-start gap-space-2xs">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}

            {/* Security & Reliability */}
            <article
              data-skills-animation
              style={{ "--skills-delay": "470ms" } as CSSProperties}
              className="skills-reveal-hidden group flex flex-col rounded-xl bg-surface-container-lowest p-space-xl shadow-sm transition-shadow duration-200 hover:shadow-md md:col-span-2 lg:col-span-2"
            >
              <div className="mb-space-md flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-primary-container transition-colors group-hover:bg-primary-container group-hover:text-on-primary">
                <Icon name="verified_user" className="text-[22px]" />
              </div>

              <h3 className="mb-space-sm font-headline-sm text-headline-sm font-semibold text-on-surface">
                {translations.home.skills.security.title}
              </h3>

              <div className="grid grid-cols-1 gap-space-md font-body-sm text-body-sm text-secondary sm:grid-cols-2">
                {translations.home.skills.security.items.map((item) => (
                  <div key={item} className="flex items-start gap-space-2xs">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </Container>
      </section>
    </div>
  );
}