// app/admin/(panel)/Contact/page.tsx

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";
import {
  getAdminContact,
  updateAdminContact,
} from "@/lib/api/admin-contacts";
import AdminMessageInbox from "@/components/admin/AdminMessageInbox";



type ContactFormData = {
  email: string;
  location: string;
  github: string;
  linkedin: string;
  x: string;
  formHeadline: string;
  formHeadlineAr: string;
  formDescription: string;
  formDescriptionAr: string;
  formHeadlineAccent: string;
  formHeadlineAccentAr: string;
};

const initialContactData: ContactFormData = {
  email: "",
  location: "",
  github: "",
  linkedin: "",
  x: "",
  formHeadline: "",
  formHeadlineAr: "",
  formDescription: "",
  formDescriptionAr: "",
  formHeadlineAccent: "",
  formHeadlineAccentAr: "",
};

type ContactValidationErrors = Partial<
  Record<
    keyof ContactFormData,
    | "emailRequired"
    | "emailInvalid"
    | "emailTooLong"
    | "locationTooLong"
    | "urlInvalid"
    | "urlTooLong"
    | "headlineTooLong"
  >
>;

const inputClassName =
  "mt-1.5 w-full min-w-0 rounded-md border border-outline-variant/50 bg-surface-container-lowest px-3 py-2.5 text-sm leading-5 text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-2 focus:ring-primary/15 dark:bg-surface-container-lowest dark:focus:border-primary";

const labelClassName =
  "block text-sm font-medium text-on-surface";

const technicalLabelClassName =
  "block font-label-tech text-[10px] leading-4 font-medium uppercase tracking-wide text-on-surface-variant";

const sectionClassName =
  "rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8";

export default function AdminContactPage() {
  const { locale, translations } = useAdminLocale();
  const contact = translations.contactPage;

  const [editorLocale, setEditorLocale] = useState<"en" | "ar">(locale);

  const [formData, setFormData] =
    useState<ContactFormData>(initialContactData);

  const [savedData, setSavedData] =
    useState<ContactFormData>(initialContactData);

  const [notificationKey, setNotificationKey] = useState<
    "saved" | "reverted" | "noChanges" | null
  >(null);

  const [validationErrors, setValidationErrors] =
    useState<ContactValidationErrors>({});

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadContact = useCallback(async () => {
    try {
      const contactData = await getAdminContact();

      setFormData(contactData);
      setSavedData(contactData);
      setLoadError(null);
    } catch {
      setLoadError(contact.errors.load);
    } finally {
      setIsLoading(false);
    }
  }, [contact.errors.load]);

  useEffect(() => {
  const timeoutId = window.setTimeout(() => {
    void loadContact();
  }, 0);

  return () => window.clearTimeout(timeoutId);
}, [loadContact]);

  useEffect(() => {
    if (isLoading || loadError) return;

    if (window.location.hash !== "#message-inbox") return;

    const firstFrame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const inbox = document.getElementById("message-inbox");

        inbox?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });

    return () => window.cancelAnimationFrame(firstFrame);
  }, [isLoading, loadError]);


  const isDirty =
    JSON.stringify(formData) !== JSON.stringify(savedData);

  function updateField(
    field: keyof ContactFormData,
    value: string,
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));

    setValidationErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setNotificationKey(null);
  }

  function validateForm(): ContactValidationErrors {
    const errors: ContactValidationErrors = {};

    const email = formData.email.trim();

    if (!email) {
      errors.email = "emailRequired";
    } else if (email.length > 254) {
      errors.email = "emailTooLong";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "emailInvalid";
    }

    if (formData.location.length > 200) {
      errors.location = "locationTooLong";
    }

    const socialFields = ["github", "linkedin", "x"] as const;

    for (const field of socialFields) {
      const value = formData[field].trim();

      if (!value) continue;

      if (value.length > 2048) {
        errors[field] = "urlTooLong";
        continue;
      }

      try {
        const url = new URL(value);

        if (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname
        ) {
          errors[field] = "urlInvalid";
        }
      } catch {
        errors[field] = "urlInvalid";
      }
    }

    const headlineFields = [
      "formHeadline",
      "formHeadlineAr",
      "formHeadlineAccent",
      "formHeadlineAccentAr",
    ] as const;

    for (const field of headlineFields) {
      if (formData[field].length > 200) {
        errors[field] = "headlineTooLong";
      }
    }

    return errors;
  }

  async function handleSave() {
    const errors = validateForm();

    setValidationErrors(errors);
    setSaveError(null);

    if (Object.keys(errors).length > 0) {
      setNotificationKey(null);
      return;
    }

    if (!isDirty) {
      setNotificationKey("noChanges");
      return;
    }

    setIsSaving(true);
    setNotificationKey(null);

    try {
      const updatedContact = await updateAdminContact(formData);

      setFormData(updatedContact);
      setSavedData(updatedContact);
      setNotificationKey("saved");
    } catch {
      setSaveError(contact.errors.save);
    } finally {
      setIsSaving(false);
    }
  }

  function handleRevert() {
    setFormData({ ...savedData });
    setSaveError(null);
    setNotificationKey("reverted");
  }

  function renderInput(
    field: keyof ContactFormData,
    label: string,
    placeholder: string,
    type = "text",
    compactLabel = false,
  ) {
    return (
      <div className="min-w-0">
        <label
          htmlFor={field}
          className={compactLabel ? technicalLabelClassName : labelClassName}
        >
          {label}
        </label>

        <input
          id={field}
          disabled={isSaving}
          name={field}
          type={type}
          value={formData[field]}
          placeholder={placeholder}
          onChange={(event) =>
            updateField(field, event.target.value)
          }
          aria-invalid={Boolean(validationErrors[field])}
          aria-describedby={
            validationErrors[field] ? `${field}-error` : undefined
          }
          className={inputClassName}
          autoComplete="on"
          dir={
            field === "email" ||
              field === "github" ||
              field === "linkedin" ||
              field === "x"
              ? "ltr"
              : undefined
          }
        />
        {validationErrors[field] && (
          <p
            id={`${field}-error`}
            role="alert"
            className="mt-1.5 text-sm text-red-600 dark:text-red-400"
          >
            {contact.validation[validationErrors[field]!]}
          </p>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-background"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm text-on-surface-variant">
          {contact.loading}
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {loadError}
        </p>

        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            setLoadError(null);
            void loadContact();
          }}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary"
        >
          {contact.retry}
        </button>
      </div>
    );
  }

  return (
    <div
      className="admin-contact min-h-screen w-full bg-background px-margin-mobile py-space-lg pb-28 lg:px-margin-desktop"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {/* Page Header */}
      <section className="admin-contact-enter mb-10">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />

          <span className="font-label-tech text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
            {contact.eyebrow}
          </span>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="font-headline-lg text-[36px] font-semibold leading-[44px] tracking-tight text-on-background">
              {contact.title}
            </h1>

            <p className="mt-2 max-w-3xl text-body-md leading-6 text-on-surface-variant">
              {contact.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start rounded-lg bg-surface-container px-3 py-2 lg:self-end">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
              {contact.schemaLabel}
            </span>

            <span className="rounded bg-surface-container-low px-2 py-1 font-label-tech text-[10px] text-primary">
              {contact.schemaVersion}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Direct Communication */}
          <section className={`${sectionClassName} admin-contact-enter admin-contact-delay-1`}>
            <div className="mb-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1.5 rounded-full bg-primary" />

                <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                  {contact.sections.direct.title}
                </h2>
              </div>

              <span className="font-label-tech text-[10px] text-on-surface-variant">
                {contact.sections.direct.pointer}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {([
                {
                  field: "email",
                  label: contact.fields.email,
                  placeholder: contact.placeholders.email,
                  icon: "mail",
                  type: "email",
                },
                {
                  field: "location",
                  label: contact.fields.location,
                  placeholder: contact.placeholders.location,
                  icon: "location_on",
                  type: "text",
                },
              ] as const).map((item) => (
                <div key={item.field} className="min-w-0">
                  <label htmlFor={item.field} className={technicalLabelClassName}>
                    {item.label}
                  </label>
                  <div className="mt-1.5 flex min-w-0 items-center gap-2 rounded-md border border-outline-variant/50 bg-surface-container-low px-3 transition-colors focus-within:border-primary focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/15 dark:bg-surface-container-lowest">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined flex h-5 w-5 shrink-0 items-center justify-center text-[18px] leading-none text-on-surface-variant"
                    >
                      {item.icon}
                    </span>
                    <input
                      id={item.field}
                      disabled={isSaving}
                      name={item.field}
                      type={item.type}
                      value={formData[item.field]}
                      placeholder={item.placeholder}
                      onChange={(event) => updateField(item.field, event.target.value)}
                      aria-invalid={Boolean(validationErrors[item.field])}
                      aria-describedby={validationErrors[item.field] ? `${item.field}-error` : undefined}
                      className="h-10 min-w-0 flex-1 bg-transparent px-0 text-sm leading-5 text-on-surface outline-none placeholder:text-on-surface-variant/70"
                      autoComplete="on"
                      dir={item.field === "email" ? "ltr" : undefined}
                    />
                  </div>
                  {validationErrors[item.field] && (
                    <p id={`${item.field}-error`} role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                      {contact.validation[validationErrors[item.field]!]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Static map-style preview: visual only until map integration is implemented. */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {contact.preview.location}
                </span>
                <span className="font-label-tech text-[10px] text-on-surface-variant">
                  {formData.location.trim() || contact.sidebar.pending}
                </span>
              </div>
              <div className="relative isolate h-44 overflow-hidden rounded-lg border border-[#cbd8e5] bg-[#eaf2f7]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(24deg, transparent 47%, #ffffff 47.5%, #ffffff 50.5%, transparent 51%), linear-gradient(118deg, transparent 35%, #ffffff 35.5%, #ffffff 39%, transparent 39.5%), linear-gradient(90deg, transparent 18%, #d3e0e9 18.5%, #d3e0e9 20%, transparent 20.5%, transparent 72%, #d3e0e9 72.5%, #d3e0e9 74%, transparent 74.5%), linear-gradient(0deg, transparent 24%, #d3e0e9 24.5%, #d3e0e9 26%, transparent 26.5%, transparent 67%, #d3e0e9 67.5%, #d3e0e9 69%, transparent 69.5%)",
                    backgroundSize: "100% 100%",
                  }}
                />
                <div aria-hidden="true" className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#cce8f4]/70 blur-2xl" />
                <div className="absolute left-1/2 top-[43%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                  <span aria-hidden="true" className="material-symbols-outlined text-[32px] leading-none text-primary drop-shadow-sm">
                    location_on
                  </span>
                  <span className="mt-1 max-w-[min(80vw,22rem)] truncate rounded-md border border-[#d9e3eb] bg-white px-3 py-1.5 font-label-tech text-[10px] font-medium text-[#172b45] shadow-sm">
                    {formData.location.trim() || contact.sidebar.pending}
                  </span>
                </div>
                <span className="absolute bottom-3 left-3 rounded-md border border-[#d9e3eb] bg-white/95 px-2.5 py-1.5 font-label-tech text-[9px] text-[#46566b] shadow-sm">
                  {contact.preview.illustrative}
                </span>
              </div>
            </div>
          </section>

          {/* Social Channels */}
          <section className={`${sectionClassName} admin-contact-enter admin-contact-delay-2`}>
            <div className="mb-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1.5 rounded-full bg-primary" />

                <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                  {contact.sections.socials.title}
                </h2>
              </div>

              <span className="font-label-tech text-[10px] text-on-surface-variant">
                {contact.sections.socials.pointer}
              </span>
            </div>

            <div className="space-y-3">
              {([
                {
                  field: "github",
                  label: contact.fields.github,
                  placeholder: contact.placeholders.github,
                  icon: "terminal",
                },
                {
                  field: "linkedin",
                  label: contact.fields.linkedin,
                  placeholder: contact.placeholders.linkedin,
                  icon: "business_center",
                },
                {
                  field: "x",
                  label: contact.fields.x,
                  placeholder: contact.placeholders.x,
                  icon: "public",
                },
              ] as const).map((social) => (
                <div
                  key={social.field}
                  className="grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)_1.25rem] items-center gap-3 rounded-lg bg-surface-container-low p-3 sm:gap-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-md bg-surface-container text-primary">
                    <span aria-hidden="true" className="material-symbols-outlined flex items-center justify-center text-[20px] leading-none">
                      {social.icon}
                    </span>
                  </div>
                  <div className="min-w-0">
                    {renderInput(
                      social.field,
                      social.label,
                      social.placeholder,
                      "url",
                      true,
                    )}
                  </div>
                  <span aria-hidden="true" className="material-symbols-outlined flex h-5 w-5 items-center justify-center self-center text-[18px] leading-none text-primary">
                    verified
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Public Contact Form */}
          <section className={`${sectionClassName} admin-contact-enter admin-contact-delay-3`}>
            <div className="mb-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1.5 rounded-full bg-primary" />

                <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                  {contact.sections.form.title}
                </h2>
              </div>

              <span className="font-label-tech text-[10px] text-on-surface-variant">
                {contact.sections.form.pointer}
              </span>
            </div>

            <div className="mb-4 flex justify-end">
              <div
                dir="ltr"
                role="group"
                aria-label={contact.languageSelectorLabel}
                className="inline-flex items-center gap-1 rounded-lg border border-outline-variant/40 p-1"
              >
                {(["en", "ar"] as const).map((language) => (
                  <button
                    key={language}
                    disabled={isSaving}
                    type="button"
                    onClick={() => setEditorLocale(language)}
                    aria-pressed={editorLocale === language}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${editorLocale === language
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:bg-surface-container"
                      }`}
                  >
                    {language.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {renderInput(
                editorLocale === "ar" ? "formHeadlineAr" : "formHeadline",
                contact.fields.formHeadline,
                contact.placeholders.formHeadline,
              )}

              {renderInput(
                editorLocale === "ar"
                  ? "formHeadlineAccentAr"
                  : "formHeadlineAccent",
                contact.fields.formHeadlineAccent,
                contact.placeholders.formHeadlineAccent,
              )}

              <div>
                <label
                  htmlFor={editorLocale === "ar" ? "formDescriptionAr" : "formDescription"}
                  className={labelClassName}
                >
                  {contact.fields.formDescription}
                </label>

                <textarea
                  id={editorLocale === "ar" ? "formDescriptionAr" : "formDescription"}
                  name={editorLocale === "ar" ? "formDescriptionAr" : "formDescription"}
                  rows={4}
                  value={editorLocale === "ar" ? formData.formDescriptionAr : formData.formDescription}
                  placeholder={contact.placeholders.formDescription}
                  disabled={isSaving}
                  onChange={(event) =>
                    updateField(
                      editorLocale === "ar" ? "formDescriptionAr" : "formDescription",
                      event.target.value,
                    )
                  }
                  className={`${inputClassName} mt-1.5 min-h-28 resize-y`}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Reference-inspired configuration sidebar. Statuses below are illustrative, not connected integrations. */}
        <aside className="admin-contact-enter admin-contact-delay-2 space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                {contact.protection.title}
              </span>
              <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-primary">
                shield
              </span>
            </div>

            <p className="text-body-sm leading-6 text-on-surface-variant">
              {contact.sidebar.description}
            </p>

            <div className="mt-5 space-y-3 rounded-lg border border-outline-variant/20 bg-surface-container-low p-4 font-label-tech text-[10px]">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <span className="text-on-surface-variant">
                  {contact.protection.status}
                </span>
                <span className="font-semibold text-on-surface">
                  {contact.protection.notConnected}
                </span>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <span className="text-on-surface-variant">
                  {contact.protection.dailyQuota}
                </span>
                <span className="font-semibold text-on-surface">
                  {contact.protection.notConfigured}
                </span>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <span className="text-on-surface-variant">
                  {contact.protection.webhook}
                </span>
                <span className="font-semibold text-on-surface-variant">
                  {contact.protection.notConnected}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2" aria-hidden="true">
              <div className="h-20 rounded-md bg-gradient-to-b from-surface-container to-surface-container-high" />
              <div className="h-20 rounded-md bg-gradient-to-b from-surface-container-high to-surface-container" />
              <div className="h-20 rounded-md bg-gradient-to-b from-surface-container to-surface-container-high" />
            </div>
            <p className="mt-2 font-label-tech text-[9px] leading-4 text-on-surface-variant">
              {contact.protection.illustrative}
            </p>
          </section>

          <section className="rounded-xl bg-surface-container-low p-6">
            <div className="mb-4 flex items-center gap-2 text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                info
              </span>
              <h2 className="font-label-tech text-[10px] font-bold uppercase tracking-wider">
                {contact.sidebar.title}
              </h2>
            </div>

            <p className="text-body-sm leading-6 text-on-surface-variant">
              {contact.sidebar.description}
            </p>

            <div className="mt-5 space-y-4 border-t border-outline-variant/30 pt-4">
              <div>
                <p className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {contact.sidebar.emailLabel}
                </p>
                <p className="mt-1 break-all text-sm text-on-surface">
                  {formData.email || contact.sidebar.pending}
                </p>
              </div>

              <div>
                <p className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {contact.sidebar.locationLabel}
                </p>
                <p className="mt-1 text-sm text-on-surface">
                  {formData.location || contact.sidebar.pending}
                </p>
              </div>

              <div>
                <p className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {contact.sidebar.channelsLabel}
                </p>
                <p className="mt-1 text-sm text-on-surface">
                  {[formData.github, formData.linkedin, formData.x].filter(Boolean).length} / 3
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <AdminMessageInbox translations={contact.inbox} />

      {/* Save Bar */}
      <div className="admin-contact-enter admin-contact-delay-3 sticky bottom-4 z-30 mt-10 rounded-xl bg-surface-container-lowest/90 p-4 shadow-xl backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-2 font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant"
            aria-live="polite"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isDirty ? "bg-primary" : "bg-on-surface-variant"
                }`}
            />

            {isDirty
              ? contact.saveBar.unsaved
              : contact.saveBar.saved}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRevert}
              disabled={
                isSaving ||
                !isDirty ||
                Object.keys(validationErrors).some(
                  (key) => Boolean(
                    validationErrors[key as keyof ContactFormData]
                  )
                )
              }
              className="rounded-lg bg-surface-container px-4 py-2.5 font-label-tech text-[10px] uppercase tracking-wider text-on-surface transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {contact.saveBar.revert}
            </button>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!isDirty || isSaving}
              className="rounded-lg bg-primary px-4 py-2.5 font-label-tech text-[10px] uppercase tracking-wider text-on-primary transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? contact.saving : contact.saveBar.save}
            </button>
          </div>
        </div>

        {notificationKey && (
          <p role="status" className="mt-3 text-sm text-on-surface-variant">
            {notificationKey === "saved"
              ? contact.notifications.saved
              : notificationKey === "reverted"
                ? contact.notifications.reverted
                : contact.messages.noChanges}
          </p>
        )}

        {saveError && (
          <p
            role="alert"
            className="mt-3 text-sm text-red-600 dark:text-red-400"
          >
            {saveError}
          </p>
        )}
      </div>
    </div>
  );
}