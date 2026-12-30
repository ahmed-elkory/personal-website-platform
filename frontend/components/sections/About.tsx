import AboutAnimationController from "../ui/AboutAnimationController";
import type { CSSProperties } from "react";
import { getTranslations } from "@/lib/i18n/getTranslations";
import type { PublicProfile } from "@/lib/api/types";
const principles = [
  {
    number: "01",
    title: "Simplicity Before Complexity",
    description:
      "Good engineering starts by understanding the problem before introducing complexity. I prefer straightforward solutions that are easy to understand, test, maintain, and evolve.",
  },
  {
    number: "02",
    title: "Design for Maintainability",
    description:
      "Software is not finished when it works. Code should remain understandable as the system grows, making future changes safer and reducing unnecessary technical debt.",
  },
  {
    number: "03",
    title: "Reliability Is a Feature",
    description:
      "A system should remain dependable when real-world conditions become difficult. Performance, failure handling, data quality, security, and observability are part of engineering—not afterthoughts.",
  },
];

const learningAreas = [
  {
    title: "Backend Engineering",
    status: "ACTIVE",
    technologies: "Java · Spring Boot · REST APIs · PostgreSQL/MySQL",
  },
  {
    title: "System Design",
    status: "DEEPENING",
    technologies: "Architecture · scalability · reliability · trade-offs",
  },
  {
    title: "Modern Web Development",
    status: "BUILDING",
    technologies: "Next.js · TypeScript · React",
  },
  {
    title: "Engineering & Delivery",
    status: "BUILDING",
    technologies: "Docker · CI/CD · GitHub Actions",
  },
];



type AboutProps = {
  locale: "en" | "ar";
  profile: PublicProfile | null;
};

export default function About({ locale, profile }: AboutProps) {
  const translations = getTranslations(locale);

  const editorialHeadline =
  (locale === "ar"
    ? profile?.editorialHeadlineAr
    : profile?.editorialHeadlineEn
  )?.trim() || translations.about.introduction.title;

const philosophy =
  (locale === "ar"
    ? profile?.philosophyAr
    : profile?.philosophyEn
  )?.trim() || translations.about.introduction.description;

  const principleTranslations = translations.about.engineering.principles;
const learningTranslations = translations.about.learning.areas;
  return (
    <section id="about" aria-labelledby="about-heading" className="py-20 md:py-24 lg:py-28">
      <AboutAnimationController />
      <div className="space-y-20">
{/* Introduction */}
<section
  aria-labelledby="about-heading"
  data-about-intro-section
  className="max-w-3xl"
>
  <div
    data-about-animation
    style={{ "--about-delay": "0ms" } as CSSProperties}
    className="about-reveal-hidden flex items-center gap-space-xs"
  >
    <span className="h-2 w-2 rounded-full bg-primary" />
    <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
      {translations.about.introduction.eyebrow}
    </span>
  </div>

  <h2
    id="about-heading"
    data-about-animation
    style={{ "--about-delay": "120ms" } as CSSProperties}
    className="about-reveal-hidden mt-6 mb-space-md font-display-hero text-display-hero-mobile font-bold tracking-tight text-foreground lg:text-display-hero"
  >
    {editorialHeadline}
  </h2>

  <p
    data-about-animation
    style={{ "--about-delay": "240ms" } as CSSProperties}
    className="about-reveal-hidden font-body-lg text-body-lg leading-relaxed text-muted-foreground"
  >
    {philosophy}
  </p>
</section>

        {/* Engineering Approach */}
<section
  aria-labelledby="engineering-approach-heading"
  data-about-engineering-section
  className="about-reveal-hidden grid gap-12 lg:grid-cols-12 lg:gap-16"
>
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
              {translations.about.engineering.eyebrow}
            </p>
            <h2
              id="engineering-approach-heading"
              className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              {translations.about.engineering.title}
            </h2>
            <p className="mt-6 leading-7 text-muted-foreground">
              {translations.about.engineering.description}
            </p>
                  <div className="mt-8 hidden items-center gap-2 text-primary lg:flex">
        <span className="material-symbols-outlined text-[20px]">
          architecture
        </span>

        <span className="font-mono text-xs font-medium tracking-[0.12em]">
          ARCHITECTURAL_PRINCIPLES.MD
        </span>
      </div>
          </div>
          <div className="flex flex-col gap-space-md lg:col-span-8">
  {principles.map((principle, index) => {
    const icons = ["rocket_launch", "balance", "monitoring"];
    const translation = principleTranslations[index];

    return (
      <article
        key={principle.number}
        className="rounded-xl bg-surface-container-low p-space-md transition-colors duration-200 hover:bg-surface-container sm:p-space-lg md:p-space-xl"
      >
        <div className="flex flex-col items-start gap-space-md sm:flex-row">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary shadow-sm">
            <span className="material-symbols-outlined text-[22px]">
              {icons[index]}
            </span>
          </div>

          <div className="flex flex-col gap-space-xs">
            <h3 className="text-[18px] font-semibold tracking-tight text-foreground sm:text-[20px]">
              {translation.title}
            </h3>

            <p className="text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
              {translation.description}
            </p>
          </div>
        </div>
      </article>
    );
  })}
</div>
        </section>
        {/* Learning Path */}
<section
  aria-labelledby="learning-heading"
  data-about-learning-section
  className="rounded-xl border border-outline-variant/30 bg-surface-container-low p-space-md sm:p-space-xl lg:p-space-2xl"
>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div
  data-about-learning-animation
  style={{ "--about-delay": "0ms" } as CSSProperties}
  className="about-reveal-hidden lg:col-span-5"
>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
                {translations.about.learning.eyebrow}
              </p>
              <h2
                id="learning-heading"
                className="mt-4 text-3xl font-semibold tracking-tight text-foreground"
              >
                {translations.about.learning.title}
              </h2>
              <p className="mt-6 leading-7 text-muted-foreground">
                {translations.about.learning.description}
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="divide-y divide-border border-y border-border">
                {learningAreas.map((area, index) => {
  const translation = learningTranslations[index];

  return (
                  

                  
                  
  <article
    key={area.title}
    data-about-learning-animation
    style={
      {
        "--about-delay": `${120 + index * 90}ms`,
      } as CSSProperties
    }
    className="about-reveal-hidden py-6 first:pt-0 last:pb-0"
  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <h3 className="text-lg font-semibold text-foreground">
                        {translation.title}
                      </h3>
                      <span className="font-mono text-xs font-medium tracking-[0.12em] text-primary">
                        {translation.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {translation.technologies}
                    </p>
                  </article>
                )})}
              </div>
            </div>
          </div>
        </section>

{/* CTA */}
<section
  aria-labelledby="about-cta-heading"
  data-about-cta-section
  className="about-reveal-hidden flex flex-col items-start justify-between gap-space-xl rounded-xl bg-surface-container-lowest p-space-xl shadow-sm lg:flex-row lg:items-center lg:p-space-2xl"
>
  <div className="max-w-xl">
    <h2
      id="about-cta-heading"
      className="font-headline-lg text-headline-lg tracking-tight text-foreground"
    >
      {translations.about.cta.title}
    </h2>

    <p className="font-body-md text-body-md text-muted-foreground">
      {translations.about.cta.description}
    </p>
  </div>

  <div className="flex w-full shrink-0 items-center gap-space-md lg:w-auto">
    <a
      href="#contact"
      className="inline-flex w-full items-center justify-center gap-space-xs bg-primary-container hover:bg-primary text-on-primary font-body-md font-medium px-space-lg py-space-sm rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:translate-y-0.5 lg:w-auto"
    >
      <span>{translations.about.cta.button}</span>
      <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
    </a>
  </div>
</section>
      </div>
    </section>
  );
}
