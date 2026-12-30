// app/admin/(panel)/projects/page.tsx

"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getAdminProjects,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
  type AdminProject,
  type ProjectStatus,
} from "@/lib/api/projects";

import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";

type Project = AdminProject;
type ProjectForm = Omit<Project, "id">;





const EMPTY_FORM: ProjectForm = {
  title: "",
  titleAr: "",
  slug: "",
  category: "",
  categoryAr: "",
  description: "",
  descriptionAr: "",
  problemSolved: "",
  problemSolvedAr: "",
  architectureStrategy: "",
  architectureStrategyAr: "",
  technologies: [],
  repositoryUrl: "",
  demoUrl: "",
  imageUrl: "",
  status: "in-progress",
  featured: false,
  published: false,
  order: 1,
};

function generateSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const inputClass =
  "w-full rounded-DEFAULT border border-outline-variant/60 bg-surface-container-low px-3 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15";

const labelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-on-surface-variant";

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

function StatCard({
  label,
  value,
  suffix,
  icon,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  icon: string;
}) {
  return (
    <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-on-surface">
            {value}
            {suffix && (
              <span className="ml-1 text-sm font-normal text-on-surface-variant">
                {suffix}
              </span>
            )}
          </p>
        </div>

        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-primary">
          <Icon name={icon} className="text-xl" />
        </span>
      </div>
    </article>
  );
}

function StatusBadge({
  status,
  labels,
}: {
  status: ProjectStatus;
  labels: Record<ProjectStatus, string>;
}) {
  const styles: Record<ProjectStatus, string> = {
    completed:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    "in-progress": "bg-blue-500/10 text-primary",
    planned: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status]}
    </span>
  );



}


function ProjectModal({
  project,
  onClose,
  onSave,
  onDelete,
}: {
  project: Project | null;
  onClose: () => void;
  onSave: (form: ProjectForm) => Promise<void>;
  onDelete: (project: Project) => void;
}) {
  const { locale, translations } = useAdminLocale();
  const t = translations.projectsPage;
  const [editorLocaleOverride, setEditorLocaleOverride] =
    useState<"en" | "ar" | null>(null);

  const editorLocale = editorLocaleOverride ?? locale;

  const [form, setForm] = useState<ProjectForm>(
    project
      ? {
        title: project.title,
        titleAr: project.titleAr ?? "",
        slug: project.slug,
        category: project.category,
        categoryAr: project.categoryAr ?? "",
        description: project.description,
        descriptionAr: project.descriptionAr ?? "",
        problemSolved: project.problemSolved,
        problemSolvedAr: project.problemSolvedAr ?? "",
        architectureStrategy: project.architectureStrategy,
        architectureStrategyAr: project.architectureStrategyAr ?? "",
        technologies: [...project.technologies],
        repositoryUrl: project.repositoryUrl,
        demoUrl: project.demoUrl,
        imageUrl: project.imageUrl,
        status: project.status,
        featured: project.featured,
        published: project.published,
        order: project.order,
      }
      : { ...EMPTY_FORM },
  );

  const [technologyInput, setTechnologyInput] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function update<K extends keyof ProjectForm>(
    key: K,
    value: ProjectForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function addTechnology(value: string) {
    const technologies = value
      .split(",")
      .map((technology) => technology.trim())
      .filter(Boolean);

    if (technologies.length === 0) return;

    update(
      "technologies",
      Array.from(new Set([...form.technologies, ...technologies])),
    );

    setTechnologyInput("");
  }

  function removeTechnology(technologyToRemove: string) {
    update(
      "technologies",
      form.technologies.filter(
        (technology) => technology !== technologyToRemove,
      ),
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSaving) return;

    if (!form.title.trim()) {
      setError(t.validation.titleRequired);
      return;
    }

    if (!form.description.trim()) {
      setError(t.validation.descriptionRequired);
      return;
    }

    if (form.title.trim().length > 200) {
      setError("English title cannot exceed 200 characters.");
      return;
    }

    if (form.titleAr.trim().length > 200) {
      setError("Arabic title cannot exceed 200 characters.");
      return;
    }

    if (form.slug.trim().length > 200) {
      setError("Slug cannot exceed 200 characters.");
      return;
    }

    if (form.category.trim().length > 120) {
      setError("Category cannot exceed 120 characters.");
      return;
    }

    if (form.categoryAr.trim().length > 120) {
      setError("Arabic category cannot exceed 120 characters.");
      return;
    }

    if (form.technologies.some(
      (technology) => technology.trim().length > 100,
    )) {
      setError("Each technology must not exceed 100 characters.");
      return;
    }

    if (
      form.repositoryUrl &&
      !/^https?:\/\//i.test(form.repositoryUrl)
    ) {
      setError(t.validation.repositoryUrlInvalid);
      return;
    }

    if (form.demoUrl && !/^https?:\/\//i.test(form.demoUrl)) {
      setError(t.validation.demoUrlInvalid);
      return;
    }

    if (form.imageUrl && !/^https?:\/\//i.test(form.imageUrl)) {
      setError(t.validation.imageUrlInvalid);
      return;
    }

    const slug = form.slug.trim() || generateSlug(form.title);

    if (!slug) {
      setError("Please enter a valid project slug.");
      return;
    }

    const technologies = technologyInput.trim()
      ? Array.from(
        new Set([
          ...form.technologies,
          ...technologyInput
            .split(",")
            .map((technology) => technology.trim())
            .filter(Boolean),
        ]),
      )
      : form.technologies;

    setError("");
    setIsSaving(true);

    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        titleAr: form.titleAr.trim(),
        slug,
        category: form.category.trim(),
        categoryAr: form.categoryAr.trim(),
        description: form.description.trim(),
        descriptionAr: form.descriptionAr.trim(),
        problemSolved: form.problemSolved.trim(),
        problemSolvedAr: form.problemSolvedAr.trim(),
        architectureStrategy: form.architectureStrategy.trim(),
        architectureStrategyAr: form.architectureStrategyAr.trim(),
        technologies,
        repositoryUrl: form.repositoryUrl.trim(),
        demoUrl: form.demoUrl.trim(),
        imageUrl: form.imageUrl.trim(),
        order: Math.max(1, Number(form.order) || 1),
      });
    } catch (error: unknown) {
      const message = t.errors.save;

      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  const fieldClass =
    "w-full rounded-md border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm leading-6 text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15";

  const fieldLabelClass =
    "mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="my-auto flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-outline-variant/40 bg-surface-container-lowest shadow-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-outline-variant/30 bg-surface-container px-5 py-5 sm:px-8">
          <div className="min-w-0">
            <div
              dir="ltr"
              className="mb-3 flex w-fit items-center justify-end gap-1 rounded-lg border border-outline-variant/40 p-1 sm:ml-auto"
              aria-label="Project content language"
            >
              {(["en", "ar"] as const).map((language) => (
                <button
                  key={language}
                  type="button"
                  onClick={() => setEditorLocaleOverride(language)}
                  aria-pressed={editorLocale === language}
                  className={`min-w-10 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${editorLocale === language ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-high"}`}
                >
                  {language.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
              {project ? t.modal.editTitle : t.modal.createTitle}
              <span className="ml-2 text-slate-500">
                {"// ID: "}{project ? project.id : "NEW"}
              </span>
            </p>

            <h2
              id="project-modal-title"
              className="mt-1 text-lg font-semibold tracking-tight text-on-surface sm:text-xl"
            >
              {project
                ? `${t.actions.edit}: ${editorLocale === "ar" ? (project.titleAr || project.title) : project.title}`
                : t.actions.newProject}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.closeLabel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <Icon name="close" className="text-xl" />
          </button>
        </header>

        {/* Scrollable form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-8">
            {/* Title + slug */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-title"
                >
                  {t.fields.title} *
                </label>

                <input
                  id="project-title"
                  className={fieldClass}
                  value={editorLocale === "ar" ? form.titleAr : form.title}
                  onChange={(event) =>
                    update(editorLocale === "ar" ? "titleAr" : "title", event.target.value)
                  }
                  placeholder={t.placeholders.title}
                  required={editorLocale === "en"}
                />
              </div>

              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-slug"
                >
                  {t.fields.slug}
                </label>

                <div className="flex min-w-0 items-center overflow-hidden rounded-md border border-outline-variant/60 bg-surface-container-low">
                  <span className="shrink-0 pl-3 text-sm text-on-surface-variant">
                    /projects/
                  </span>

                  <input
                    id="project-slug"
                    className="min-w-0 flex-1 bg-transparent px-1 py-2.5 font-mono text-sm text-on-surface outline-none placeholder:text-on-surface-variant/60"
                    value={form.slug}
                    onChange={(event) =>
                      update("slug", event.target.value)
                    }
                    placeholder={t.placeholders.slug}
                  />
                </div>
              </div>
            </div>

            {/* Category + order */}
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(140px,0.7fr)]">
              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-category"
                >
                  {t.fields.category}
                </label>

                <input
                  id="project-category"
                  className={fieldClass}
                  value={editorLocale === "ar" ? form.categoryAr : form.category}
                  onChange={(event) =>
                    update(editorLocale === "ar" ? "categoryAr" : "category", event.target.value)
                  }
                  placeholder={t.placeholders.category}
                />
              </div>

              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-order"
                >
                  {t.fields.order}
                </label>

                <input
                  id="project-order"
                  type="number"
                  min="1"
                  className={fieldClass}
                  value={form.order}
                  onChange={(event) =>
                    update("order", Number(event.target.value))
                  }
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                className={fieldLabelClass}
                htmlFor="project-description"
              >
                {t.fields.description} *
              </label>

              <textarea
                id="project-description"
                className={`${fieldClass} min-h-20 resize-y`}
                value={editorLocale === "ar" ? form.descriptionAr : form.description}
                onChange={(event) =>
                  update(editorLocale === "ar" ? "descriptionAr" : "description", event.target.value)
                }
                placeholder={t.placeholders.description}
                rows={3}
                required={editorLocale === "en"}
              />
            </div>

            {/* Problem + architecture */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-problem-solved"
                >
                  {t.fields.problemSolved}
                </label>

                <textarea
                  id="project-problem-solved"
                  className={`${fieldClass} min-h-28 resize-y`}
                  value={editorLocale === "ar" ? form.problemSolvedAr : form.problemSolved}
                  onChange={(event) =>
                    update(editorLocale === "ar" ? "problemSolvedAr" : "problemSolved", event.target.value)
                  }
                  placeholder={t.placeholders.problemSolved}
                  rows={4}
                />
              </div>

              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-architecture-strategy"
                >
                  {t.fields.architectureStrategy}
                </label>

                <textarea
                  id="project-architecture-strategy"
                  className={`${fieldClass} min-h-28 resize-y`}
                  value={editorLocale === "ar" ? form.architectureStrategyAr : form.architectureStrategy}
                  onChange={(event) =>
                    update(
                      editorLocale === "ar" ? "architectureStrategyAr" : "architectureStrategy",
                      event.target.value,
                    )
                  }
                  placeholder={t.placeholders.architectureStrategy}
                  rows={4}
                />
              </div>
            </div>

            {/* Technologies */}
            <div>
              <label
                className={fieldLabelClass}
                htmlFor="project-technologies"
              >
                {t.fields.technologies}
              </label>

              <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-md border border-outline-variant/60 bg-surface-container-low p-2">
                {form.technologies.map((technology) => (
                  <span
                    key={technology}
                    className="min-w-[120px] flex-1 bg-transparent px-1 py-1 font-mono text-xs text-on-surface outline-none placeholder:text-on-surface-variant/60"
                  >
                    {technology}

                    <button
                      type="button"
                      onClick={() => removeTechnology(technology)}
                      aria-label={`${t.modal.removeTechnology}: ${technology}`}
                      className="rounded text-slate-500 transition hover:text-red-600"
                    >
                      <Icon name="close" className="text-sm" />
                    </button>
                  </span>
                ))}

                <input
                  id="project-technologies"
                  className="min-w-[120px] flex-1 bg-transparent px-1 py-1 font-mono text-xs text-on-surface caret-primary outline-none placeholder:text-on-surface-variant/60"
                  value={technologyInput}
                  onChange={(event) =>
                    setTechnologyInput(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === ","
                    ) {
                      event.preventDefault();
                      addTechnology(technologyInput);
                    }

                    if (
                      event.key === "Backspace" &&
                      !technologyInput &&
                      form.technologies.length > 0
                    ) {
                      removeTechnology(
                        form.technologies[
                        form.technologies.length - 1
                        ],
                      );
                    }
                  }}
                  placeholder={t.placeholders.technology}
                  aria-label={t.modal.addTechnologyLabel}
                />
              </div>

              <p className="mt-1 text-xs text-on-surface-variant">
                {t.modal.technologyHint}
              </p>
            </div>

            {/* Repository + demo */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-repository"
                >
                  {t.fields.repositoryUrl}
                </label>

                <div className="flex items-center gap-2">
                  <Icon
                    name="folder_code"
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="project-repository"
                    type="url"
                    className={fieldClass}
                    value={form.repositoryUrl}
                    onChange={(event) =>
                      update("repositoryUrl", event.target.value)
                    }
                    placeholder="https://github.com/..."
                  />
                </div>
              </div>

              <div>
                <label
                  className={fieldLabelClass}
                  htmlFor="project-demo"
                >
                  {t.fields.demoUrl}
                </label>

                <div className="flex items-center gap-2">
                  <Icon
                    name="open_in_new"
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="project-demo"
                    type="url"
                    className={fieldClass}
                    value={form.demoUrl}
                    onChange={(event) =>
                      update("demoUrl", event.target.value)
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            {/* Featured toggle */}
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-md bg-surface-container px-4 py-4">
              <span>
                <span className="block text-sm font-semibold text-on-surface">
                  {t.fields.featured}
                </span>

                <span className="mt-1 block text-xs leading-5 text-on-surface-variant">
                  {t.modal.featuredDescription}
                </span>
              </span>

              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) =>
                  update("featured", event.target.checked)
                }
                className="peer sr-only"
              />

              <span
                aria-hidden="true"
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${form.featured
                  ? "bg-blue-600"
                  : "bg-outline-variant"
                  }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${form.featured
                    ? locale === "ar"
                      ? "-translate-x-[22px]"
                      : "translate-x-[22px]"
                    : locale === "ar"
                      ? "translate-x-0.5"
                      : "translate-x-0.5"
                    }`}
                />
              </span>
            </label>

            {/* Additional settings: retained from the original form */}
            <details className="rounded-md border border-outline-variant/50">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-on-surface">
                {t.modal.additionalSettings}
              </summary>

              <div className="space-y-4 border-t border-outline-variant/50 p-4">
                <div>
                  <label
                    className={fieldLabelClass}
                    htmlFor="project-image"
                  >
                    {t.fields.imageUrl}
                  </label>

                  <input
                    id="project-image"
                    type="url"
                    className={fieldClass}
                    value={form.imageUrl}
                    onChange={(event) =>
                      update("imageUrl", event.target.value)
                    }
                    placeholder="https://example.com/project-image.png"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      className={fieldLabelClass}
                      htmlFor="project-status"
                    >
                      {t.fields.status}
                    </label>

                    <select
                      id="project-status"
                      className={fieldClass}
                      value={form.status}
                      onChange={(event) =>
                        update(
                          "status",
                          event.target.value as ProjectStatus,
                        )
                      }
                    >
                      <option value="completed">{t.status.completed}</option>
                      <option value="in-progress">{t.status.inProgress}</option>
                      <option value="planned">{t.status.planned}</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-on-surface">
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(event) =>
                          update("published", event.target.checked)
                        }
                        className="h-4 w-4 accent-blue-600"
                      />

                      <span>
                        <span className="block font-medium">
                          {t.fields.published}
                        </span>
                        <span className="mt-0.5 block text-xs text-on-surface-variant">
                          {t.modal.publishedDescription}
                        </span>
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </details>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </p>
            )}
          </div>

          {/* Footer */}
          <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-outline-variant/40 bg-surface-container-lowest px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            {project ? (
              <button
                type="button"
                onClick={() => {
                  if (project) {
                    onDelete(project);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 self-start text-sm font-medium text-red-600 transition hover:text-red-700"
              >
                <Icon name="delete" className="text-base" />
                {t.actions.delete}
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-surface-container px-4 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
              >
                {t.actions.cancel}
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving
                  ? locale === "ar"
                    ? "جارٍ الحفظ..."
                    : "Saving..."
                  : project
                    ? t.actions.save
                    : t.actions.newProject}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}

function DeleteModal({
  project,
  onClose,
  onConfirm,
}: {
  project: Project;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const { locale, translations } = useAdminLocale();
  const t = translations.projectsPage;
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");


  async function handleConfirm(): Promise<void> {
    if (isDeleting) return;

    setError("");
    setIsDeleting(true);

    try {
      await onConfirm();
    } catch (error: unknown) {
      const message = t.errors.delete;
      setError(message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-project-title"
        className="w-full max-w-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-error/10 text-error">
            <Icon name="warning" className="text-xl" />
          </span>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-error">
              {t.deleteDialog.title}
            </p>

            <h2
              id="delete-project-title"
              className="mt-1 text-lg font-semibold text-on-surface"
            >
              {t.deleteDialog.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-on-surface-variant">
              {t.deleteDialog.description}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-surface-container-low p-3">
          <p className="text-sm font-medium text-on-surface">
            {locale === "ar" ? (project.titleAr || project.title) : project.title}
          </p>

          <p className="mt-1 text-xs text-on-surface-variant">
            {(locale === "ar" ? (project.categoryAr || project.category) : project.category) || t.messages.projectFallback}
          </p>
        </div>



        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-DEFAULT px-4 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.deleteDialog.cancel}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="rounded-DEFAULT bg-error px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting
              ? locale === "ar"
                ? "جارٍ الحذف..."
                : "Deleting..."
              : t.deleteDialog.confirm}
          </button>
        </div>
      </section>
    </div>
  );


}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [publicationFilter, setPublicationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("order");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const [notice, setNotice] = useState("");

  const [isReordering, setIsReordering] = useState(false);
  const [reorderError, setReorderError] = useState<string | null>(null);

  const publishedCount = projects.filter((project) => project.published).length;
  const featuredCount = projects.filter((project) => project.featured).length;

  const { locale, translations } = useAdminLocale();
  const t = translations.projectsPage;

  useEffect(() => {
    let isActive = true;

    async function loadProjects() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getAdminProjects();

        if (isActive) {
          setProjects(data);
        }
      } catch (error: unknown) {
        if (!isActive) return;
        const message = t.errors.load;
        setLoadError(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      isActive = false;
    };
  }, [loadAttempt, locale]);

  const visibleProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return projects
      .filter((project) => {
        const matchesSearch = [
          project.title, project.titleAr,
          project.slug,
          project.category, project.categoryAr,
          project.description, project.descriptionAr,
          project.problemSolved, project.problemSolvedAr,
          project.architectureStrategy, project.architectureStrategyAr,
          ...project.technologies,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

        const matchesStatus =
          statusFilter === "all" || project.status === statusFilter;

        const matchesPublication =
          publicationFilter === "all" ||
          (publicationFilter === "published" && project.published) ||
          (publicationFilter === "draft" && !project.published);

        return matchesSearch && matchesStatus && matchesPublication;
      })
      .sort((a, b) => {
        if (sortBy === "title") {
          return (locale === "ar" ? (a.titleAr || a.title) : a.title).localeCompare(locale === "ar" ? (b.titleAr || b.title) : b.title);
        }

        if (sortBy === "featured") {
          return Number(b.featured) - Number(a.featured) || a.order - b.order;
        }

        return a.order - b.order;
      });
  }, [projects, search, statusFilter, publicationFilter, sortBy, locale]);


  const canReorder =
    sortBy === "order" &&
    !search.trim() &&
    statusFilter === "all" &&
    publicationFilter === "all";

  function openCreateModal() {
    setEditingProject(null);
    setIsCreating(true);
  }

  function openEditModal(project: Project) {
    setIsCreating(false);
    setEditingProject(project);
  }

  function closeEditor() {
    setIsCreating(false);
    setEditingProject(null);
  }

  async function saveProject(form: ProjectForm): Promise<void> {
    if (editingProject) {
      const updatedProject = await updateProject(
        editingProject.id,
        form,
      );

      setProjects((current) =>
        current.map((project) =>
          project.id === updatedProject.id
            ? updatedProject
            : project,
        ),
      );

      setNotice(t.notifications.updated);
      closeEditor();
      return;
    }

    const createdProject = await createProject(form);

    setProjects((current) => [...current, createdProject]);

    setNotice(t.notifications.created);
    closeEditor();
  }

  async function confirmDelete(): Promise<void> {
    if (!deletingProject) return;

    const projectToDelete = deletingProject;

    await deleteProject(projectToDelete.id);

    setProjects((current) =>
      current.filter((project) => project.id !== projectToDelete.id),
    );

    if (editingProject?.id === projectToDelete.id) {
      closeEditor();
    }

    setNotice(t.notifications.deleted);
    setDeletingProject(null);
  }




  async function moveProject(
    project: Project,
    direction: -1 | 1,
  ): Promise<void> {
    if (!canReorder || isReordering) return;

    const ordered = [...projects].sort((a, b) => a.order - b.order);
    const currentIndex = ordered.findIndex((item) => item.id === project.id);
    const nextIndex = currentIndex + direction;

    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= ordered.length) {
      return;
    }

    const nextOrder = [...ordered];

    [nextOrder[currentIndex], nextOrder[nextIndex]] = [
      nextOrder[nextIndex],
      nextOrder[currentIndex],
    ];

    setIsReordering(true);
    setReorderError(null);

    try {
      const updatedProjects = await reorderProjects(
        nextOrder.map((item) => item.id),
      );

      setProjects(updatedProjects);
      setNotice(t.notifications.updated);
    } catch (error: unknown) {
      const message = t.errors.reorder;
      setReorderError(message);
    } finally {
      setIsReordering(false);
    }
  }

  return (
    <main
      data-admin-projects
      className="min-h-screen w-full bg-background px-margin-mobile py-space-lg pb-28 lg:px-margin-desktop"
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-8">
        {/* Page header */}
        <section className="admin-projects-enter flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-on-surface-variant">
              <span className="text-primary">{t.eyebrow}</span>
              <span className="mx-2">/</span>
              {String(projects.length).padStart(2, "0")} {t.table.project}
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-on-background sm:text-4xl">
              {t.title}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant sm:text-base">
              {t.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFilterOpen((current) => !current)}
              aria-expanded={isFilterOpen}
              className="inline-flex items-center gap-2 rounded-DEFAULT border border-outline-variant/40 bg-surface-container px-4 py-3 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Icon name="filter_list" />
              {t.filters.label}
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-DEFAULT bg-primary px-5 py-3 text-sm font-medium text-on-primary shadow-sm transition-opacity hover:opacity-90"
            >
              <Icon name="add" />
              {t.actions.newProject}
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section
          aria-label="Project statistics"
          className="admin-projects-enter admin-projects-delay-1 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label={t.stats.total}
            value={projects.length.toString().padStart(2, "0")}
            icon="layers"
          />

          <StatCard
            label={t.stats.published}
            value={publishedCount.toString().padStart(2, "0")}
            icon="public"
          />

          <StatCard
            label={t.stats.featured}
            value={featuredCount}
            suffix={`/ ${projects.length}`}
            icon="star"
          />

          <StatCard
            label={t.stats.completed}
            value={projects.filter((p) => p.status === "completed").length}
            icon="task_alt"
          />
        </section>

        {/* Search and filters */}
        <section className="admin-projects-enter admin-projects-delay-2 space-y-4">
          <div className="relative">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-on-surface-variant"
            />

            <input
              type="search"
              aria-label={t.search.label}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search.placeholder}
              className={`${inputClass} pl-10`}
            />
          </div>

          {isFilterOpen && (
            <div className="grid gap-4 rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-4 sm:grid-cols-3">
              <div>
                <label className={labelClass} htmlFor="filter-status">
                  {t.filters.label}
                </label>

                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={inputClass}
                >
                  <option value="all">{t.filters.all}</option>
                  <option value="completed">{t.status.completed}</option>
                  <option value="in-progress">{t.status.inProgress}</option>
                  <option value="planned">{t.status.planned}</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="filter-publication">
                  {t.filters.publication}
                </label>

                <select
                  id="filter-publication"
                  value={publicationFilter}
                  onChange={(event) =>
                    setPublicationFilter(event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="all">{t.filters.all}</option>
                  <option value="published">{t.filters.published}</option>
                  <option value="draft">{t.filters.unpublished}</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="sort-projects">
                  {t.sorting.label}
                </label>

                <select
                  id="sort-projects"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className={inputClass}
                >
                  <option value="order">{t.sorting.displayOrder}</option>
                  <option value="title">{t.sorting.titleAsc}</option>
                  <option value="featured">{t.stats.featured}</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPublicationFilter("all");
                    setSortBy("order");
                  }}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {t.filters.all}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Project list */}
        <section className="admin-projects-enter admin-projects-delay-3 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-on-surface-variant">
              {t.table.project}
            </h2>

            <p className="text-xs text-on-surface-variant">
              {visibleProjects.length} / {projects.length}{" "}
              {t.messages.projectCount}
            </p>
          </div>

                    {reorderError && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
            >
              {reorderError}
            </p>
          )}

          {isLoading ? (
            <div
              role="status"
              className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-6 py-16 text-center"
            >
              <Icon
                name="progress_activity"
                className="animate-spin text-4xl text-primary"
              />

              <p className="mt-3 text-sm text-on-surface-variant">
                {locale === "ar" ? "جارٍ تحميل المشاريع..." : "Loading projects..."}
              </p>
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-xl border border-error/30 bg-surface-container-lowest px-6 py-16 text-center"
            >
              <Icon
                name="error_outline"
                className="text-4xl text-error"
              />

              <h3 className="mt-3 text-lg font-semibold text-on-surface">
                {locale === "ar" ? "تعذر تحميل المشاريع" : "Unable to load projects"}
              </h3>

              <p className="mt-2 text-sm text-on-surface-variant">
                {loadError}
              </p>

              <button
                type="button"
                onClick={() => setLoadAttempt((current) => current + 1)}
                className="mt-5 rounded-DEFAULT bg-primary px-4 py-2.5 text-sm font-medium text-on-primary"
              >
                {locale === "ar" ? "إعادة المحاولة" : "Retry"}
              </button>
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-lowest px-6 py-16 text-center">
              <Icon
                name="folder_open"
                className="text-4xl text-on-surface-variant"
              />

              <h3 className="mt-3 text-lg font-semibold text-on-surface">
                {t.empty.title}
              </h3>

              <p className="mt-2 text-sm text-on-surface-variant">
                {t.search.noResults}
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 rounded-DEFAULT bg-primary px-4 py-2.5 text-sm font-medium text-on-primary"
              >
                {t.actions.newProject}
              </button>
            </div>
          ) : (
            visibleProjects.map((project, index) => (
              <article
                key={project.id}
                style={{ animationDelay: `${Math.min(index * 80, 320)}ms` }}
                className="admin-project-card-enter overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <div className="grid gap-5 p-4 sm:p-5 xl:grid-cols-[285px_minmax(0,1fr)] xl:gap-8 xl:p-6">
                  {/* Image */}
                  <div className="space-y-3">
                    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-outline-variant/30 bg-surface-container">
                      {project.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.imageUrl}
                          alt={`${locale === "ar" ? (project.titleAr || project.title) : project.title} preview`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 p-6 text-center">
                          <Icon
                            name="terminal"
                            className="text-4xl text-primary"
                          />

                          <span className="font-mono text-xs text-on-surface-variant">
                            {t.modal.createTitle}
                          </span>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-slate-950/75 px-3 py-2 text-xs text-white">
                        <span className="truncate font-mono">
                          {(locale === "ar" ? (project.categoryAr || project.category) : project.category) || t.messages.projectFallback}
                        </span>

                        <span className="shrink-0 font-mono">
                          #{String(project.order).padStart(2, "0")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-container p-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                          {t.fields.repositoryUrl}
                        </p>

                        <p className="mt-1 truncate text-xs font-medium text-on-surface">
                          {project.repositoryUrl
                            ? t.messages.repositoryLinked
                            : t.messages.noRepository}
                        </p>
                      </div>

                      <Icon
                        name={
                          project.repositoryUrl
                            ? "check_circle"
                            : "link_off"
                        }
                        className="text-xl text-primary"
                      />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex min-w-0 flex-col">
                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant sm:text-xs">
                          <span className="font-semibold text-primary">
                            {(locale === "ar" ? (project.categoryAr || project.category) : project.category) || t.messages.uncategorized}
                          </span>

                          <span aria-hidden="true">•</span>

                          <span>
                            ORDER: {String(project.order).padStart(2, "0")}
                          </span>
                        </div>

                        <h3 className="mt-2 break-words text-xl font-semibold tracking-tight text-on-surface sm:text-2xl">
                          {locale === "ar" ? (project.titleAr || project.title) : project.title}
                        </h3>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <StatusBadge
                          status={project.status}
                          labels={{
                            completed: t.status.completed,
                            "in-progress": t.status.inProgress,
                            planned: t.status.planned,
                          }}
                        />

                        {project.published ? (
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                            {t.status.published}
                          </span>
                        ) : (
                          <span className="rounded-full bg-surface-container px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
                            {t.status.unpublished}
                          </span>
                        )}

                        {project.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                            <Icon name="star" className="text-sm" />
                            {t.status.featured}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-on-surface-variant sm:text-base">
                      {locale === "ar" ? (project.descriptionAr || project.description) : project.description}
                    </p>

                    {/* Technologies */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.map((technology) => (
                        <span
                          key={technology}
                          className="rounded-sm bg-surface-container px-2.5 py-1.5 font-mono text-[11px] text-on-surface"
                        >
                          {technology}
                        </span>
                      ))}

                      {project.technologies.length === 0 && (
                        <span className="text-xs text-on-surface-variant">
                          {t.messages.noTechnologies}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-auto flex flex-col justify-between gap-4 border-t border-outline-variant/40 pt-5 lg:mt-6 lg:flex-row lg:items-center">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                        {project.repositoryUrl && (
                          <a
                            href={project.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1.5 text-xs text-on-surface-variant transition-colors hover:text-primary"
                          >
                            <Icon name="code" className="text-base" />
                            <span className="max-w-40 truncate">
                              {t.fields.repositoryUrl}
                            </span>
                            <Icon
                              name="open_in_new"
                              className="text-sm"
                            />
                          </a>
                        )}

                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant transition-colors hover:text-primary"
                          >
                            <Icon name="open_in_new" className="text-base" />
                            {t.fields.demoUrl}
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveProject(project, -1)}
                          disabled={!canReorder || isReordering || index === 0}
                          aria-label={`${t.messages.moveUp}: ${locale === "ar" ? (project.titleAr || project.title) : project.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant/40 text-on-surface-variant transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Icon name="arrow_upward" className="text-lg" />
                        </button>

                        <button
                          type="button"
                          onClick={() => moveProject(project, 1)}
                          disabled={
                            !canReorder ||
                            isReordering ||
                            index === visibleProjects.length - 1
                          }
                          aria-label={`${t.messages.moveDown}: ${locale === "ar" ? (project.titleAr || project.title) : project.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-DEFAULT border border-outline-variant/40 text-on-surface-variant transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Icon name="arrow_downward" className="text-lg" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-surface-container px-3 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
                        >
                          <Icon name="edit" className="text-base" />
                          {t.actions.edit}
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingProject(project)}
                          className="inline-flex items-center gap-1.5 rounded-DEFAULT bg-error/10 px-3 py-2.5 text-sm font-medium text-error transition-colors hover:bg-error/20"
                        >
                          <Icon name="delete" className="text-base" />
                          {t.actions.delete}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Informational note */}
        <aside className="flex items-start gap-3 rounded-xl border border-primary/10 bg-primary/5 p-4 sm:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary">
            <Icon name="info" className="text-xl" />
          </span>

          <div>
            <h3 className="text-sm font-semibold text-on-surface">
              {t.messages.synchronizationTitle}
            </h3>

            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              {t.messages.localStorageNotice}
            </p>
          </div>
        </aside>
      </div>

      {/* Feedback */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[90] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface shadow-xl"
        >
          <Icon name="check_circle" className="text-lg text-primary" />
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label={t.messages.closeNotification}
            className="ml-2 text-on-surface-variant hover:text-on-surface"
          >
            <Icon name="close" className="text-lg" />
          </button>
        </div>
      )}

      {/* Project editor */}
      {(isCreating || editingProject) && (
        <ProjectModal
          key={editingProject?.id ?? "new-project"}
          project={editingProject}
          onClose={closeEditor}
          onSave={saveProject}
          onDelete={(project) => {
            closeEditor();
            setDeletingProject(project);
          }}
        />
      )}

      {/* Delete confirmation */}
      {deletingProject && (
        <DeleteModal
          project={deletingProject}
          onClose={() => setDeletingProject(null)}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  );
}
