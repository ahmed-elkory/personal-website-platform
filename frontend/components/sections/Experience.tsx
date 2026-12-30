import ExperienceAnimationController from "../ui/ExperienceAnimationController";
import { getTranslations } from "@/lib/i18n/getTranslations";
import type { PublicExperience } from "@/lib/api/types";




type ExperienceProps = {
  locale: "en" | "ar";
  experiences: PublicExperience[];
};

export default function Experience({
  locale,
  experiences,
}: ExperienceProps) {
  const translations = getTranslations(locale);
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      data-experience-section
      className="border-t border-border py-20 md:py-24 lg:py-28"
    >
      <ExperienceAnimationController />
      <div>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-primary">
          {translations.experience.eyebrow}
        </p>

        <div
          data-experience-header
          className="mt-4 max-w-3xl experience-reveal-hidden"
        >
          <h2
            id="experience-heading"
            className="font-sans text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
          >
            {translations.experience.title}
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {translations.experience.description}
          </p>
        </div>

        <div
          data-experience-timeline
          className="relative mt-16 pl-6 sm:pl-space-xl"
        >
          <div
            aria-hidden="true"
            data-experience-line
            className="experience-line-hidden absolute bottom-2 left-[7px] top-2 w-[2px] bg-surface-container-high sm:left-[11px]"
          />

          <div className="flex flex-col gap-space-xl sm:gap-space-2xl">
            {experiences.map((experience) => {
              const role =
                (locale === "ar" ? experience.titleAr : null)?.trim() ||
                experience.titleEn;

              const organization =
                (locale === "ar" ? experience.companyAr : null)?.trim() ||
                experience.companyEn;

              const achievements =
                (locale === "ar" ? experience.achievementsAr : null)?.trim() ||
                experience.achievementsEn;

              const [overviewSection = "", responsibilitiesSection = ""] = (
                achievements ?? ""
              ).split(/\r?\n\s*\r?\n/, 2);

              const overview = overviewSection.trim();

              const responsibilities = responsibilitiesSection
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean);

              const period = [
                experience.startDate,
                experience.current
                  ? translations.experience.current
                  : experience.endDate,
              ]
                .filter(Boolean)
                .join(" \u2014 ");

              return (
                <article
                  key={experience.id}
                  data-experience-item
                  className="relative flex flex-col gap-space-xs experience-item-hidden"
                >
                  <div
                    aria-hidden="true"
                    data-experience-dot
                    className="experience-dot-hidden absolute -left-[calc(1.5rem+7px)] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-surface-container-lowest shadow-sm sm:-left-[calc(2rem+11px)]"
                  >
                    <div className="h-2 w-2 rounded-full bg-primary ring-4 ring-surface-container-lowest" />
                  </div>

                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-space-2xs">
                    <h3 className="font-headline-sm text-headline-sm font-semibold text-foreground">
                      {role}
                    </h3>

                    <span
                      className={
                        experience.current
                          ? "experience-current flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-emerald-500"
                          : "font-mono text-xs tracking-wider text-muted-foreground"
                      }
                    >
                      {experience.current && (
                        <span
                          aria-hidden="true"
                          className="experience-current-dot h-1.5 w-1.5 rounded-full bg-emerald-500"
                        />
                      )}

                      {period}
                    </span>
                  </div>

                  <p className="mb-1 text-sm font-medium text-primary">
                    {organization}
                  </p>

                  {overview && (
                    <p className="text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
                      {overview}
                    </p>
                  )}

                  {responsibilities.length > 0 && (
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
                      {responsibilities.map((responsibility, index) => (
                        <li key={`${experience.id}-responsibility-${index}`}>
                          {responsibility}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
