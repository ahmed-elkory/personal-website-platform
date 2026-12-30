import Link from "next/link";
import Container from "@/components/layout/Container";
import ProjectsAnimationController from "../ui/ProjectsAnimationController";
import { getTranslations } from "@/lib/i18n/getTranslations";
import type { PublicProject } from "@/lib/api/types";
import Image from "next/image";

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

function getLocalizedValue(
  locale: "en" | "ar",
  arabic: string | null,
  english: string | null,
): string | null {
  if (locale === "ar" && arabic?.trim()) {
    return arabic.trim();
  }

  return english?.trim() || null;
}

export default function Projects({
  locale,
  projects,
}: {
  locale: "en" | "ar";
  projects: PublicProject[];
}) {
  const translations = getTranslations(locale);
  const project = translations.projects;

  const visualLabels = project.labels;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      data-projects-section
      className="w-full bg-surface-container-low py-space-3xl lg:py-space-4xl"
    >
      <ProjectsAnimationController />

      <Container>
        <div
          data-projects-header
          className="projects-header-hidden mb-space-2xl flex flex-col gap-space-md md:flex-row md:items-end md:justify-between"
        >
          <div className="flex max-w-xl flex-col items-start">
            <span className="mb-space-2xs font-label-eyebrow text-label-eyebrow uppercase text-primary">
              {project.eyebrow}
            </span>

            <h2
              id="projects-heading"
              className="font-headline-lg text-headline-lg font-bold tracking-tight text-on-surface"
            >
              {project.title}
            </h2>

            <p className="mt-space-2xs font-body-md text-body-md leading-relaxed text-secondary">
              {project.description}
            </p>
          </div>

          <span className="font-label-tech text-label-tech font-semibold text-primary">
            {project.selectedWork}
          </span>
        </div>

        {projects.length === 0 ? (
          <p className="font-body-md text-body-md text-secondary">
            {visualLabels.noProjects}
          </p>
        ) : (
          <div className="flex flex-col gap-space-xl">
            {projects.map((item) => {
              const title = getLocalizedValue(
                locale,
                item.titleAr,
                item.title,
              );

              const category = getLocalizedValue(
                locale,
                item.categoryAr,
                item.category,
              );

              const description = getLocalizedValue(
                locale,
                item.descriptionAr,
                item.description,
              );

              const problem = getLocalizedValue(
                locale,
                item.problemSolvedAr,
                item.problemSolved,
              );

              const architecture = getLocalizedValue(
                locale,
                item.architectureStrategyAr,
                item.architectureStrategy,
              );

              const technologies = item.technologies ?? [];

              const statusLabel =
                item.status === "COMPLETED"
                  ? visualLabels.statuses.completed
                  : item.status === "IN_PROGRESS"
                    ? visualLabels.statuses.inProgress
                    : visualLabels.statuses.planned;

              return (
                <article
                  key={item.slug}
                  data-project-card
                  className="projects-card-hidden overflow-hidden rounded-xl bg-surface-container-lowest shadow-md"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Technical visual */}
                    <div
                      data-project-visual
                      className="projects-visual-hidden relative flex flex-col justify-between overflow-hidden bg-inverse-surface p-space-lg text-inverse-on-surface sm:p-space-xl lg:col-span-6"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-5"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle, #fff 1px, transparent 1px)",
                          backgroundSize: "16px 16px",
                        }}
                      />

                      <div className="relative">
                        <div className="mb-space-lg flex items-center justify-between border-b border-surface-variant/20 pb-space-md">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-error" />
                            <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

                            <span
                              dir="ltr"
                              className="ml-2 truncate font-code-inline text-code-inline text-surface-variant/80"
                            >
                              {item.slug}
                            </span>
                          </div>

                          <span className="hidden rounded bg-primary-container px-2 py-0.5 font-label-tech text-[10px] font-medium text-on-primary sm:inline-block">
                            {category || visualLabels.overview}
                          </span>
                        </div>

                        {item.imageUrl ? (
                          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface-container-lowest/5">
                            <Image
                              src={item.imageUrl}
                              alt={`${title || item.slug} project preview`}
                              fill
                              unoptimized
                              sizes="(max-width: 1024px) 100vw, 50vw"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="rounded-lg bg-surface-container-lowest/5 p-space-md">
                            <div className="mb-space-sm flex items-center justify-between font-label-tech text-xs text-surface-variant">
                              <span>{visualLabels.overview}</span>
                              <span className="font-bold text-emerald-400">
                                {statusLabel}
                              </span>
                            </div>

                            <div className="flex flex-col gap-2">
                              {technologies.map((technology, index) => (
                                <div
                                  key={technology}
                                  className="flex items-center gap-3 rounded bg-surface-container-lowest/5 px-3 py-2.5"
                                >
                                  <span className="font-label-tech text-xs text-primary-fixed">
                                    {String(index + 1).padStart(2, "0")}
                                  </span>

                                  <span className="font-code-inline text-sm text-inverse-on-surface">
                                    {technology}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="relative mt-space-lg grid grid-cols-3 gap-space-xs text-center font-label-tech">
                        <div className="rounded bg-surface-container-lowest/5 p-2">
                          <div className="text-xs text-surface-variant/80">
                            {visualLabels.status}
                          </div>
                          <div className="text-sm font-bold text-white">
                            {statusLabel}
                          </div>
                        </div>

                        <div className="rounded bg-surface-container-lowest/5 p-2">
                          <div className="text-xs text-surface-variant/80">
                            {visualLabels.technologies}
                          </div>
                          <div className="text-sm font-bold text-emerald-400">
                            {technologies.length}
                          </div>
                        </div>

                        <div className="rounded bg-surface-container-lowest/5 p-2">
                          <div className="text-xs text-surface-variant/80">
                            {visualLabels.featured}
                          </div>
                          <div className="text-sm font-bold text-primary-fixed">
                            {item.featured ? visualLabels.yes : "—"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Project narrative */}
                    <div
                      data-project-content
                      className="projects-content-hidden flex flex-col justify-between p-space-lg sm:p-space-xl lg:col-span-6 lg:p-space-xl"
                    >
                      <div>
                        {category && (
                          <span className="font-label-eyebrow text-label-eyebrow uppercase text-primary">
                            {category}
                          </span>
                        )}

                        <h3 className="mt-1 font-headline-lg text-headline-lg font-bold text-on-surface">
                          {title}
                        </h3>

                        {description && (
                          <p className="mt-space-sm font-body-md text-body-md leading-relaxed text-secondary">
                            {description}
                          </p>
                        )}

                        {(problem || architecture) && (
                          <div className="mt-space-lg space-y-space-sm">
                            {problem && (
                              <div className="rounded-lg bg-surface-container-low p-space-md">
                                <div className="mb-1 font-label-tech text-label-tech font-semibold text-primary">
                                  {project.project.problemLabel}
                                </div>

                                <p className="font-body-sm text-body-sm text-on-surface-variant">
                                  {problem}
                                </p>
                              </div>
                            )}

                            {architecture && (
                              <div className="rounded-lg bg-surface-container-low p-space-md">
                                <div className="mb-1 font-label-tech text-label-tech font-semibold text-primary">
                                  {project.project.architectureLabel}
                                </div>

                                <p className="font-body-sm text-body-sm text-on-surface-variant">
                                  {architecture}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-space-lg flex flex-wrap gap-space-xs">
                          {technologies.map((technology) => (
                            <span
                              key={technology}
                              className="rounded bg-surface-container px-space-xs py-1 font-label-tech text-label-tech font-medium text-on-surface"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-space-xl flex flex-wrap items-center gap-space-lg border-t border-outline-variant/40 pt-space-md">
                        {item.repositoryUrl && (
                          <a
                            href={item.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-label-tech text-label-tech font-bold text-primary hover:underline"
                          >
                            <span>{project.project.github}</span>
                            <Icon
                              name="arrow_outward"
                              className="text-[16px]"
                            />
                          </a>
                        )}

                        {item.demoUrl && (
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-label-tech text-label-tech font-bold text-primary hover:underline"
                          >
                            <span>
                              {visualLabels.liveDemo}
                            </span>
                            <Icon
                              name="arrow_outward"
                              className="text-[16px]"
                            />
                          </a>
                        )}

                        <Link
                          href="#contact"
                          className="inline-flex items-center gap-1 font-label-tech text-label-tech text-secondary transition-colors hover:text-on-surface"
                        >
                          <span>{project.project.discuss}</span>
                          <Icon
                            name="arrow_forward"
                            className="text-[16px]"
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}