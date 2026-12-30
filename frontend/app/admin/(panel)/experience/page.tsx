// app/admin/(panel)/experience/page.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";

import {
  getAdminExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  type AdminExperience,
} from "@/lib/api/admin-experiences";

type ExperienceRecord = AdminExperience;

type ExperienceForm = {
  title: { en: string; ar: string };
  company: { en: string; ar: string };
  companyUrl: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  achievements: { en: string; ar: string };
  technologies: string;
  order: number;
};

const emptyForm: ExperienceForm = {
  title: { en: "", ar: "" },
  company: { en: "", ar: "" },
  companyUrl: "",
  startDate: "",
  endDate: "",
  isCurrent: true,
  achievements: { en: "", ar: "" },
  technologies: "",
  order: 1,
};



export default function AdminExperiencePage() {

  const { translations, locale } = useAdminLocale();
  const translate = translations.experiencePage;

  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number>(0);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<"en" | "ar">(locale);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [form, setForm] = useState<ExperienceForm>(emptyForm);




  useEffect(() => {
    let isActive = true;

    async function loadExperiences() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const data = await getAdminExperiences();

        if (!isActive) return;

        setExperiences(data);

        const first = [...data].sort((a, b) => {
          if (a.isCurrent !== b.isCurrent) {
            return a.isCurrent ? -1 : 1;
          }

          return a.order - b.order;
        })[0];

        if (first) {
          setSelectedId(first.id);
          setIsCreating(false);
          setForm({
            title: { ...first.title },
            company: { ...first.company },
            companyUrl: first.companyUrl,
            startDate: first.startDate,
            endDate: first.isCurrent ? "" : first.endDate,
            isCurrent: first.isCurrent,
            achievements: { ...first.achievements },
            technologies: first.technologies.join(", "),
            order: first.order,
          });
        } else {
          setSelectedId(0);
          setIsCreating(false);
          setForm(emptyForm);
        }
      } catch (error) {
        if (!isActive) return;
        setLoadError(translate.errors.load);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadExperiences();

    return () => {
      isActive = false;
    };
  }, [loadAttempt]);



  const [deleteTarget, setDeleteTarget] =
    useState<ExperienceRecord | null>(null);

  const [visibleItems, setVisibleItems] = useState<Record<number, boolean>>({});



  const orderedExperiences = useMemo(
    () =>
      [...experiences].sort((a, b) => {
        if (a.isCurrent !== b.isCurrent) {
          return a.isCurrent ? -1 : 1;
        }

        return a.order - b.order;
      }),
    [experiences],
  );

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-experience-reveal]"),
    );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target as HTMLElement;
          const id = Number(element.dataset.experienceId);

          setVisibleItems((current) => ({
            ...current,
            [id]: true,
          }));

          observer.unobserve(element);
        });
      },
      {
        threshold: 0.12,
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [orderedExperiences.length]);

  function requestDelete(record: ExperienceRecord) {
    setDeleteTarget(record);
  }

  function cancelDelete() {
    setDeleteTarget(null);
  }

  async function executeDelete() {
    if (!deleteTarget || isDeleting) return;

    const deletedId = deleteTarget.id;

    setIsDeleting(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await deleteExperience(deletedId);

      const remaining = experiences.filter(
        (experience) => experience.id !== deletedId,
      );

      setExperiences(remaining);

      if (selectedId === deletedId) {
        if (remaining.length > 0) {
          const sortedRemaining = [...remaining].sort((a, b) => {
            if (a.isCurrent !== b.isCurrent) {
              return a.isCurrent ? -1 : 1;
            }

            return a.order - b.order;
          });

          loadExperience(sortedRemaining[0]);
        } else {
          setSelectedId(0);
          setIsCreating(false);
          setForm(emptyForm);
        }
      }

      setDeleteTarget(null);
      setActionSuccess(translate.notifications.deleted);
    } catch (error) {
      setActionError(translate.errors.delete);
    } finally {
      setIsDeleting(false);
    }
  }

  function loadExperience(record: ExperienceRecord) {
    setIsCreating(false);
    setSelectedId(record.id);

    setForm({
      title: { ...record.title },
      company: { ...record.company },
      companyUrl: record.companyUrl,
      startDate: record.startDate,
      endDate: record.isCurrent ? "" : record.endDate,
      isCurrent: record.isCurrent,
      achievements: { ...record.achievements },
      technologies: record.technologies.join(", "),
      order: record.order,
    });

    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        document
          .getElementById("experience-editor")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      });
    }
  }

  function openCreateForm() {
    setIsCreating(true);
    setSelectedId(0);
    setForm({
      ...emptyForm,
      order: experiences.length + 1,
    });

    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        document
          .getElementById("experience-editor")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function cancelForm() {
    if (isCreating) {
      const first = orderedExperiences[0];

      if (first) {
        loadExperience(first);
      }

      return;
    }

    const selected = experiences.find((experience) => experience.id === selectedId);

    if (selected) {
      loadExperience(selected);
    }
  }

  async function handleSave() {
    if (isSaving || isLoading || loadError) return;

    setActionError(null);
    setActionSuccess(null);

    if (!form.title.en.trim()) {
      setActionError(translate.validation.titleRequired);
      setEditingLanguage("en");
      return;
    }

    if (!form.company.en.trim()) {
      setActionError(translate.validation.companyRequired);
      setEditingLanguage("en");
      return;
    }

    if (!form.startDate.trim()) {
      setActionError(translate.validation.startDateRequired);
      return;
    }

    if (!form.isCurrent && !form.endDate.trim()) {
      setActionError(translate.validation.endDateRequired);
      return;
    }

    if (!Number.isInteger(form.order) || form.order < 0) {
      setActionError(translate.validation.orderInvalid);
      return;
    }

    setIsSaving(true);
    setActionError(null);
    setActionSuccess(null);

    const experienceData = {
      title: { ...form.title },
      company: { ...form.company },
      companyUrl: form.companyUrl,
      startDate: form.startDate,
      endDate: form.isCurrent ? "" : form.endDate,
      isCurrent: form.isCurrent,
      achievements: { ...form.achievements },
      technologies: form.technologies
        .split(",")
        .map((technology) => technology.trim())
        .filter(Boolean),
      order: form.order,
    };

    try {
      const savedExperience = isCreating
        ? await createExperience(experienceData)
        : await updateExperience(selectedId, experienceData);

      if (isCreating) {
        setExperiences((current) => [...current, savedExperience]);
      } else {
        setExperiences((current) =>
          current.map((experience) =>
            experience.id === savedExperience.id
              ? savedExperience
              : experience,
          ),
        );
      }

      setSelectedId(savedExperience.id);
      setIsCreating(false);

      setForm({
        ...emptyForm,
        ...savedExperience,
        title: { ...savedExperience.title },
        company: { ...savedExperience.company },
        achievements: { ...savedExperience.achievements },
        technologies: savedExperience.technologies.join(", "),
      });

      setActionSuccess(
        isCreating
          ? translate.notifications.created
          : translate.notifications.updated,
      );
    } catch (error) {
      setActionError(translate.errors.save);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main data-admin-experience className="w-full">
      <div className="flex w-full flex-col gap-space-xl px-margin-mobile py-space-lg lg:px-margin-desktop">
        {/* Page Header */}
        <section className="experience-reveal-visible flex flex-col gap-space-md md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-space-2xs">
            <div className="flex items-center gap-space-xs font-label-eyebrow text-label-eyebrow uppercase tracking-widest text-secondary">
              <span>{translate.eyebrow}</span>
              <span>{"//"}</span>
              <span className="font-medium text-primary">
                {translate.list.recordsLive}: {String(experiences.length).padStart(2, "0")}
              </span>
            </div>

            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
              {translate.title}
            </h1>

            <p className="max-w-2xl font-body-md text-body-md text-on-surface-variant">
              {translate.description}
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={isLoading || Boolean(loadError)}
            className="flex items-center gap-space-xs self-start rounded-lg bg-primary-container px-space-md py-space-sm font-body-sm text-body-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary/20 md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">
              add
            </span>
            <span>{translate.actions.add}</span>
          </button>
        </section>

        {/* Main Content */}
        <section className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
          {/* Experience Records */}
          <div className="flex flex-col gap-space-md lg:col-span-7">
            <div className="flex items-center justify-between px-space-xs pb-space-xs">
              <span className="font-label-tech text-label-tech uppercase tracking-wider text-secondary">
                {translate.list.title} ({experiences.length} {translate.list.entries})
              </span>

              <div className="flex items-center gap-space-xs font-label-tech text-label-tech text-on-surface-variant">
                <span className="experience-current-dot h-2 w-2 rounded-full bg-emerald-600" />
                <span>{translate.list.publicSyncReady}</span>
              </div>
            </div>
            {isLoading ? (
              <div className="rounded-xl bg-surface-container-lowest p-space-xl text-center shadow-sm">
                <span className="material-symbols-outlined animate-spin text-2xl text-primary">
                  progress_activity
                </span>
                <p className="mt-space-sm font-body-sm text-body-sm text-secondary">
                  {locale === "ar" ? "جارٍ تحميل الخبرات..." : "Loading experiences..."}
                </p>
              </div>
            ) : loadError ? (
              <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
                <div className="flex flex-col gap-space-sm">
                  <p className="font-body-sm text-body-sm text-error">
                    {loadError}
                  </p>

                  <button
                    type="button"
                    onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                    className="self-start rounded-lg bg-primary px-space-md py-space-xs font-body-sm text-body-sm text-on-primary transition-colors hover:bg-primary-container"
                  >
                    {locale === "ar" ? "إعادة المحاولة" : "Retry"}
                  </button>
                </div>
              </div>
            ) : orderedExperiences.length === 0 ? (
              <div className="rounded-xl bg-surface-container-lowest p-space-xl text-center shadow-sm">
                <span className="material-symbols-outlined text-3xl text-secondary">
                  work_history
                </span>
                <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant">
                  {locale === "ar"
                    ? "لا توجد خبرات مهنية حتى الآن."
                    : "No experience records found."}
                </p>
              </div>
            ) : (
              <>

                {orderedExperiences.map((experience, index) => (
                  <article
                    key={experience.id}
                    data-experience-reveal
                    data-experience-id={experience.id}
                    className={`group relative flex flex-col gap-space-xs rounded-xl bg-surface-container-lowest p-space-md shadow-sm ${visibleItems[experience.id]
                      ? "experience-item-visible"
                      : "experience-item-hidden"
                      }`}
                    style={
                      {
                        "--experience-delay": `${index * 100}ms`,
                      } as CSSProperties
                    }
                  >
                    <div className="flex items-start justify-between gap-space-sm">
                      <div className="flex min-w-0 flex-col gap-space-2xs">
                        <div className="flex flex-wrap items-center gap-space-xs">
                          <h2 className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface">
                            {experience.title[locale] || experience.title.en || experience.title.ar || (locale === "ar" ? "خبرة بدون عنوان" : "Untitled Experience")}
                          </h2>

                          {experience.isCurrent && (
                            <span className="inline-flex items-center rounded bg-secondary-container px-space-xs py-0.5 font-label-tech text-label-tech font-semibold tracking-wide text-on-secondary-fixed">
                              {translate.list.current}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-space-xs font-label-tech text-label-tech text-secondary">
                          <span className="font-medium text-on-surface">
                            {experience.company[locale] || experience.company.en || experience.company.ar}
                          </span>

                          <span>•</span>

                          <span>
                            {experience.startDate} —{" "}
                            {experience.isCurrent
                              ? translate.list.present
                              : experience.endDate}
                          </span>

                          <span>•</span>

                          <span className="text-outline">
                            {translate.list.order} #{experience.order}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-space-2xs">
                        <button
                          type="button"
                          disabled={isSaving || isDeleting}
                          onClick={() => loadExperience(experience)}
                          className="flex items-center gap-1 rounded-lg px-space-xs py-1 font-label-tech text-label-tech text-primary transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            edit
                          </span>
                          <span>[ {translate.actions.edit} ]</span>
                        </button>

                        <button
                          type="button"
                          disabled={isSaving || isDeleting}
                          onClick={() => requestDelete(experience)}
                          className="flex items-center gap-1 rounded-lg px-space-xs py-1 font-label-tech text-label-tech text-error transition-colors hover:bg-error-container/40 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            delete
                          </span>

                          <span>[ {translate.actions.delete} ]</span>
                        </button>
                      </div>
                    </div>

                    <p className="min-h-8 whitespace-pre-wrap break-words rounded-lg bg-surface-container-low/50 px-space-sm py-space-xs font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
                      {experience.achievements[locale] || experience.achievements.en || experience.achievements.ar || ""}
                    </p>

                    <div className="flex flex-wrap items-center gap-space-xs pt-space-2xs">
                      {experience.technologies.map((technology) => (
                        <span
                          key={technology}
                          className="rounded bg-surface-container-low px-space-xs py-0.5 font-label-tech text-[11px] text-secondary"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}

                {/* Timeline Information */}
                <div className="mt-space-xs flex items-center gap-space-sm rounded-xl bg-surface-container p-space-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest">
                    <span className="material-symbols-outlined text-[20px] text-primary">
                      account_tree
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-headline-sm text-[15px] font-semibold text-on-surface">
                      {translate.timeline.title}
                    </span>

                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {translate.timeline.description}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Editor */}
          <div
            id="experience-editor"
            className={`lg:col-span-5 ${isLoading || loadError ? "pointer-events-none opacity-60" : ""}`}
            aria-busy={isLoading}
          >
            <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-md">
              {/* Editor Header */}
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex flex-col">
                  <span className="font-label-eyebrow text-label-eyebrow uppercase text-primary">
                    {isCreating
                      ? translate.editor.newEyebrow
                      : `${translate.editor.editEyebrow} // #${String(selectedId).padStart(2, "0")}`}
                  </span>

                  <h2 className="font-headline-md text-headline-md text-on-surface">
                    {isCreating ? translate.editor.newTitle : translate.editor.editTitle}
                  </h2>
                </div>

                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              </div>

              <form
                className="flex flex-col gap-space-sm"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSave();
                }}
              >

                {actionError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="rounded-lg border border-error/20 bg-error-container/40 px-space-sm py-space-xs font-body-sm text-body-sm text-error"
                  >
                    {actionError}
                  </div>
                )}

                {actionSuccess && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-primary/20 bg-primary-container/30 px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface"
                  >
                    {actionSuccess}
                  </div>
                )}

                {/* Content language selector: independent from the Admin interface language */}
                <div className="flex flex-col gap-space-2xs rounded-lg bg-surface-container-low p-space-sm">
                  <span className="font-label-tech text-label-tech uppercase text-secondary">
                    {locale === "ar" ? "لغة المحتوى" : "Content language"}
                  </span>
                  <div className="grid grid-cols-2 gap-space-xs" role="group" aria-label={locale === "ar" ? "لغة المحتوى" : "Content language"}>
                    <button
                      type="button"
                      onClick={() => setEditingLanguage("en")}
                      aria-pressed={editingLanguage === "en"}
                      className={`rounded-lg px-space-sm py-space-xs font-body-sm text-body-sm transition-colors ${editingLanguage === "en" ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"}`}
                    >
                      English (EN)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLanguage("ar")}
                      aria-pressed={editingLanguage === "ar"}
                      className={`rounded-lg px-space-sm py-space-xs font-body-sm text-body-sm transition-colors ${editingLanguage === "ar" ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"}`}
                    >
                      العربية (AR)
                    </button>
                  </div>
                  <p className="font-label-tech text-[11px] text-outline">
                    {editingLanguage === "ar"
                      ? "أنت تعدّل النص العربي فقط؛ النص الإنجليزي محفوظ بشكل مستقل."
                      : "You're editing English text only; Arabic text is stored separately."}
                  </p>
                </div>

                {/* Position */}
                <div className="flex flex-col gap-space-2xs">
                  <label
                    htmlFor="position-title"
                    className="font-label-tech text-label-tech uppercase text-secondary"
                  >
                    {translate.fields.positionTitle} <span className="text-error">*</span>
                  </label>

                  <input
                    id="position-title"
                    required={editingLanguage === "en"}
                    type="text"
                    value={form.title[editingLanguage] ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        title: {
                          ...current.title,
                          [editingLanguage]: event.target.value,
                        },
                      }))
                    }
                    placeholder={editingLanguage === "ar" ? "مثال: مهندس برمجيات" : "e.g. Software Engineer"}
                    className="w-full rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* Company */}
                <div className="flex flex-col gap-space-2xs">
                  <label
                    htmlFor="company-name"
                    className="font-label-tech text-label-tech uppercase text-secondary"
                  >
                    {translate.fields.company}{" "}
                    <span className="text-error">*</span>
                  </label>

                  <input
                    id="company-name"
                    required={editingLanguage === "en"}
                    type="text"
                    value={form.company[editingLanguage]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        company: {
                          ...current.company,
                          [editingLanguage]: event.target.value,
                        },
                      }))
                    }
                    placeholder={translate.placeholders.company}
                    className="w-full rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* URL */}
                <div className="flex flex-col gap-space-2xs">
                  <label
                    htmlFor="company-url"
                    className="font-label-tech text-label-tech uppercase text-secondary"
                  >
                    {translate.fields.companyUrl}
                  </label>

                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined pointer-events-none absolute left-space-xs text-[16px] text-outline">
                      link
                    </span>

                    <input
                      id="company-url"
                      type="url"
                      value={form.companyUrl}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          companyUrl: event.target.value,
                        }))
                      }
                      placeholder={translate.placeholders.companyUrl}
                      className="w-full rounded-lg bg-surface-container-low py-space-xs pl-8 pr-space-sm font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
                  <div className="flex flex-col gap-space-2xs">
                    <label
                      htmlFor="start-date"
                      className="font-label-tech text-label-tech uppercase text-secondary"
                    >
                      {translate.fields.startDate} <span className="text-error">*</span>
                    </label>

                    <input
                      id="start-date"
                      required
                      type="text"
                      value={form.startDate}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          startDate: event.target.value,
                        }))
                      }
                      placeholder={translate.placeholders.startDate}
                      className="w-full rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="flex flex-col gap-space-2xs">
                    <label
                      htmlFor="end-date"
                      className="font-label-tech text-label-tech uppercase text-secondary"
                    >
                      {translate.fields.endDate}
                    </label>

                    <input
                      id="end-date"
                      type="text"
                      disabled={form.isCurrent}
                      value={form.endDate}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          endDate: event.target.value,
                        }))
                      }
                      placeholder={
                        form.isCurrent
                          ? translate.placeholders.endDate
                          : translate.placeholders.startDate
                      }
                      className="w-full rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline disabled:cursor-not-allowed disabled:bg-surface-container disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                {/* Current Role */}
                <div className="flex items-center gap-space-xs pt-1">
                  <input
                    id="is-current-role"
                    type="checkbox"
                    checked={form.isCurrent}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        isCurrent: event.target.checked,
                        endDate: event.target.checked ? "" : current.endDate,
                      }))
                    }
                    className="h-4 w-4 cursor-pointer rounded accent-primary focus:ring-primary/20"
                  />

                  <label
                    htmlFor="is-current-role"
                    className="cursor-pointer select-none font-body-sm text-body-sm text-on-surface"
                  >
                    {translate.fields.isCurrent}
                  </label>
                </div>

                {/* Achievements */}
                <div className="flex flex-col gap-space-2xs">
                  <div className="flex items-center justify-between gap-space-sm">
                    <label
                      htmlFor="key-achievements"
                      className="font-label-tech text-label-tech uppercase text-secondary"
                    >
                      {translate.fields.achievements}
                    </label>

                    <span className="font-label-tech text-[11px] text-outline">
                      {translate.fields.achievementsHint}
                    </span>
                  </div>

                  <textarea
                    id="key-achievements"
                    rows={4}
                    value={form.achievements[editingLanguage] ?? ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        achievements: {
                          ...current.achievements,
                          [editingLanguage]: event.target.value,
                        },
                      }))
                    }
                    placeholder={editingLanguage === "ar" ? "اكتب وصف الخبرة والإنجازات..." : "Describe the role and key achievements..."}
                    className="w-full resize-y rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* Technologies */}
                <div className="flex flex-col gap-space-2xs">
                  <label
                    htmlFor="experience-technologies"
                    className="font-label-tech text-label-tech uppercase text-secondary"
                  >
                    {locale === "ar" ? "التقنيات" : "Technologies"}
                  </label>

                  <input
                    id="experience-technologies"
                    type="text"
                    value={form.technologies}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        technologies: event.target.value,
                      }))
                    }
                    placeholder={
                      locale === "ar"
                        ? "Java, Spring Boot, MySQL"
                        : "Java, Spring Boot, MySQL"
                    }
                    aria-describedby="experience-technologies-hint"
                    className="w-full rounded-lg bg-surface-container-low px-space-sm py-space-xs font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p
                    id="experience-technologies-hint"
                    className="font-label-tech text-[11px] text-outline"
                  >
                    {locale === "ar"
                      ? "افصل بين التقنيات باستخدام الفواصل."
                      : "Separate technologies with commas."}
                  </p>
                </div>

                {/* Display Order */}
                <div className="flex items-center justify-between gap-space-sm pt-space-2xs">
                  <label
                    htmlFor="display-order"
                    className="font-label-tech text-label-tech uppercase text-secondary"
                  >
                    {translate.fields.order}
                  </label>

                  <div className="w-24">
                    <input
                      id="display-order"
                      min={0}
                      max={99}
                      type="number"
                      value={Number.isFinite(form.order) ? form.order : 1}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          order: Number(event.target.value),
                        }))
                      }
                      className="w-full rounded-lg bg-surface-container-low px-space-xs py-space-2xs text-center font-label-tech text-label-tech text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-space-sm pt-space-xs">
                  <button
                    type="button"
                    onClick={cancelForm}
                    className="rounded-lg px-space-md py-space-xs font-body-sm text-body-sm text-secondary transition-colors hover:bg-surface-container-low hover:text-on-surface"
                  >
                    {translate.actions.cancel}
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving || isDeleting}
                    className="rounded-lg bg-primary px-space-md py-space-xs font-body-sm text-body-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving
                      ? locale === "ar" ? "جارٍ الحفظ..." : "Saving..."
                      : translate.actions.save}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 p-space-md backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-experience-title"
        >
          <div className="w-full max-w-md rounded-xl animate-in fade-in zoom-in-95 duration-150 bg-surface-container-lowest p-space-xl shadow-xl">
            <div className="flex items-start gap-space-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error-container">
                <span className="material-symbols-outlined text-[22px] text-error">
                  warning
                </span>
              </div>

              <div className="flex flex-col gap-space-2xs">
                <span className="font-label-eyebrow text-label-eyebrow uppercase text-error">
                  {translate.deleteDialog.confirm}
                </span>

                <h3
                  id="delete-experience-title"
                  className="font-headline-sm text-headline-sm text-on-surface"
                >
                  {translate.deleteDialog.title} ?
                </h3>

                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {translate.deleteDialog.description}
                </p>
              </div>
            </div>

            <div className="mt-space-md rounded-lg bg-surface-container-low p-space-sm font-label-tech text-label-tech text-secondary">
              <span className="font-semibold text-on-surface">
                {deleteTarget.title[locale] ||
                  deleteTarget.title.en ||
                  deleteTarget.title.ar}
              </span>

              <span className="text-outline"> — </span>

              <span className="font-semibold text-on-surface">
                {deleteTarget.company[locale] ||
                  deleteTarget.company.en ||
                  deleteTarget.company.ar}
              </span>
            </div>

            {actionError && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-space-md rounded-lg border border-error/20 bg-error-container/40 px-space-sm py-space-xs font-body-sm text-body-sm text-error"
              >
                {actionError}
              </div>
            )}

            <div className="mt-space-md flex items-center justify-end gap-space-sm pt-space-xs">
              <button
                type="button"
                onClick={cancelDelete}
                disabled={isDeleting}
                className="rounded-lg px-space-md py-space-xs font-body-sm text-body-sm text-secondary transition-colors hover:bg-surface-container-low hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-60"
              >
                {translate.deleteDialog.cancel}
              </button>

              <button
                type="button"
                onClick={executeDelete}
                disabled={isDeleting}
                className="rounded-lg bg-error px-space-md py-space-xs font-body-sm text-body-sm font-medium text-on-error shadow-sm transition-colors hover:bg-error/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting
                  ? locale === "ar"
                    ? "جارٍ الحذف..."
                    : "Deleting..."
                  : translate.deleteDialog.confirm}
              </button>
            </div>


          </div>
        </div>
      )}
    </main>
  );
}