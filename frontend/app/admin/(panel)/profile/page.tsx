// app/admin/(panel)/profile/page.tsx

"use client";

import { useEffect, useRef, useState } from "react";

import {
  getAdminProfile,
  updateAdminProfile,
  uploadAdminResume,
  uploadAdminProfileImage,
  mapProfileResponseToForm,
  mapFormToProfileRequest,
  type AdminProfileFormValues,
} from "@/lib/api/admin-profile";

import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";

import {
  DEFAULT_PROFILE_IMAGE_PATH,
  getSafeProfileImagePath,
} from "@/lib/utils/profile-image";

import Image from "next/image";


import AdminNotification from "@/components/admin/notifications/AdminNotification";
import { useAdminNotification } from "@/components/admin/notifications/useAdminNotification";


export default function AdminProfilePage() {
  const { locale, translations } = useAdminLocale();
  const profile = translations.profilePage;

  const loadFailedMessageRef = useRef(profile.notifications.loadFailed);

  useEffect(() => {
    loadFailedMessageRef.current = profile.notifications.loadFailed;
  }, [profile.notifications.loadFailed]);

  const [failedProfileImagePath, setFailedProfileImagePath] =
    useState<string | null>(null);

  const emptyProfile: AdminProfileFormValues = {
    fullName: { en: "", ar: "" },
    eyebrow: { en: "", ar: "" },
    headline: { en: "", ar: "" },
    bio: { en: "", ar: "" },
    editorialHeadline: { en: "", ar: "" },
    philosophy: { en: "", ar: "" },
    primaryCtaLabel: { en: "", ar: "" },
    primaryCtaTarget: "",
    resumeLabel: { en: "", ar: "" },
    resumeFilePath: "",
    profileImagePath: "",
  };

  const [values, setValues] =
    useState<AdminProfileFormValues>(emptyProfile);

  const [savedValues, setSavedValues] =
    useState<AdminProfileFormValues>(emptyProfile);

  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isUploadingResume, setIsUploadingResume] = useState(false);

  const [isUploadingProfileImage, setIsUploadingProfileImage] =
    useState(false);

  const {
    notification,
    showNotification,
    dismissNotification,
  } = useAdminNotification();

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError(null);
      dismissNotification();

      try {
        const response = await getAdminProfile();

        if (!isActive) return;

        const formValues = mapProfileResponseToForm(response);

        setValues(formValues);
        setHasLoadedProfile(true);
        setSavedValues(structuredClone(formValues));
      } catch {
        if (!isActive) return;

        setLoadError(loadFailedMessageRef.current);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isActive = false;
    };
  }, []);

  const hasChanges =
    JSON.stringify(values) !== JSON.stringify(savedValues);

  const currentLocale = locale === "ar" ? "ar" : "en";

  const updateLocalizedField = (
    key:
      | "fullName"
      | "eyebrow"
      | "headline"
      | "bio"
      | "editorialHeadline"
      | "philosophy"
      | "primaryCtaLabel"
      | "resumeLabel",
    value: string,
  ) => {
    setValues((current) => ({
      ...current,
      [key]: {
        ...current[key],
        [currentLocale]: value,
      },
    }));

    setLoadError(null);
    dismissNotification();
  };

  const updateSharedField = (
    key: "primaryCtaTarget" | "resumeFilePath" | "profileImagePath",
    value: string,
  ) => {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));

    setLoadError(null);
    dismissNotification();
  };

  const handleRevert = () => {
    setValues(structuredClone(savedValues));
    setLoadError(null);
    dismissNotification();
  };


  const handleResumeUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Validate file extension.
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      showNotification({
        type: "warning",
        message: locale === "ar"
          ? "يرجى اختيار ملف PDF."
          : "Please select a PDF file.",
        duration: 0,
      });
      event.target.value = "";
      return;
    }

    // Maximum size: 5 MB.
    if (file.size > 5 * 1024 * 1024) {
      showNotification({
        type: "warning",
        message: locale === "ar"
          ? "يجب ألا يتجاوز حجم الملف 5 ميغابايت."
          : "The PDF file must not exceed 5 MB.",
        duration: 0,
      });
      event.target.value = "";
      return;
    }

    setIsUploadingResume(true);
    setLoadError(null);
    dismissNotification();

    try {
      const response = await uploadAdminResume(file);
      const updatedValues = mapProfileResponseToForm(response);

      setValues((current) => ({
        ...current,
        resumeFilePath: updatedValues.resumeFilePath,
      }));

      setSavedValues((current) => ({
        ...current,
        resumeFilePath: updatedValues.resumeFilePath,
      }));

      showNotification({
        type: "success",
        message: locale === "ar"
          ? "تم رفع السيرة الذاتية بنجاح."
          : "CV uploaded successfully.",
      });
    } catch {
      showNotification({
        type: "error",
        message: locale === "ar"
          ? "فشل رفع السيرة الذاتية. حاول مرة أخرى."
          : "CV upload failed. Please try again.",
      });
    } finally {
      setIsUploadingResume(false);
      event.target.value = "";
    }
  };


  const handleProfileImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      showNotification({
        type: "warning",
        message: locale === "ar"
          ? "يرجى اختيار صورة JPEG أو PNG."
          : "Please select a JPEG or PNG image.",
        duration: 0,
      });

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotification({
        type: "warning",
        message: locale === "ar"
          ? "يجب ألا يتجاوز حجم الصورة 5 ميغابايت."
          : "The image must not exceed 5 MB.",
        duration: 0,
      });

      event.target.value = "";
      return;
    }

    setIsUploadingProfileImage(true);
    setLoadError(null);
    dismissNotification();

    try {
      const response = await uploadAdminProfileImage(file);
      const imagePath = response.profileImagePath ?? "";

      setValues((current) => ({
        ...current,
        profileImagePath: imagePath,
      }));

      setSavedValues((current) => ({
        ...current,
        profileImagePath: imagePath,
      }));

      setFailedProfileImagePath(null);

      showNotification({
        type: "success",
        message: locale === "ar"
          ? "تم تحديث الصورة الشخصية بنجاح."
          : "Profile image uploaded successfully.",
      });
    } catch {
      showNotification({
        type: "error",
        message: locale === "ar"
          ? "فشل رفع الصورة الشخصية. حاول مرة أخرى."
          : "Profile image upload failed. Please try again.",
      });
    } finally {
      setIsUploadingProfileImage(false);
      event.target.value = "";
    }
  };

  const handleSave = async () => {
    if (
      !hasLoadedProfile ||
      isLoading ||
      isSaving ||
      isUploadingResume ||
      isUploadingProfileImage ||
      !hasChanges
    ) {
      return;
    }

    setIsSaving(true);
    setLoadError(null);
    dismissNotification();

    try {
      const request = mapFormToProfileRequest(values, savedValues);
      const response = await updateAdminProfile(request);

      const updatedValues = mapProfileResponseToForm(response);

      setValues(updatedValues);
      setSavedValues(structuredClone(updatedValues));

      showNotification({
        type: "success",
        message: profile.notifications.saved,
      });
    } catch {
      showNotification({
        type: "error",
        message: profile.notifications.saveFailed,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-profile min-h-screen w-full bg-background px-margin-mobile py-space-lg pb-28 lg:px-margin-desktop">

      {/* Page Header */}
      <section className="mb-10 admin-dashboard-enter">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />

          <span className="font-label-tech text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
            {profile.eyebrow}
          </span>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 className="font-headline-lg text-[36px] font-semibold leading-[44px] tracking-tight text-on-background">
              {profile.title}
            </h1>

            <p className="mt-2 max-w-3xl text-body-md leading-6 text-on-surface-variant">
              {profile.description}
            </p>
          </div>
        </div>

        <div className={`mt-6 flex items-center justify-between gap-4 rounded-lg bg-surface-container-high px-4 py-3 shadow-sm ${hasChanges ? "" : "opacity-90"
          }`}>
          <div className="flex items-center gap-3">
            <span className={`h-2 w-2 rounded-full ${hasChanges ? "bg-primary animate-pulse" : "bg-primary"}`} />
            <div>
              <span className="block font-label-tech text-[10px] font-semibold uppercase tracking-wider text-on-surface">
                {hasChanges ? profile.saveBar.unsaved : profile.saveBar.saved}
              </span>
              <span className="mt-0.5 block text-[12px] text-on-surface-variant">
                {hasChanges
                  ? profile.saveBar.unsavedDescription
                  : profile.saveBar.savedDescription}
              </span>
            </div>
          </div>


        </div>
      </section>



      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Personal Identity */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8 admin-dashboard-enter admin-dashboard-enter-delay-1">
            <div className="mb-7 flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                {profile.sections.identity}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="profile-full-name"
                label={profile.fields.fullName.label}
                description={profile.fields.fullName.help}
              >
                <input
                  id="profile-full-name"
                  type="text"
                  maxLength={150}
                  value={values.fullName[currentLocale]}
                  onChange={(event) =>
                    updateLocalizedField("fullName", event.target.value)
                  }
                  className={inputClassName}
                />
              </Field>



              <Field
                id="profile-eyebrow"
                label={profile.fields.eyebrow.label}
                description={profile.fields.eyebrow.help}
              >
                <input
                  id="profile-eyebrow"
                  type="text"
                  maxLength={200}
                  value={values.eyebrow[currentLocale]}
                  onChange={(event) =>
                    updateLocalizedField("eyebrow", event.target.value)
                  }
                  className={inputClassName}
                />
              </Field>
            </div>
          </section>

          {/* 2. Homepage Introduction */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8">
            <div className="mb-7 flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                {profile.sections.homepage}
              </h2>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <label className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {profile.fields.bio.label}
                </label>

                <span className="font-label-tech text-[10px] text-on-surface-variant">
                  {values.bio[currentLocale].length} / 300
                </span>
              </div>

              <p className="mb-3 text-xs leading-5 text-on-surface-variant">
                {profile.fields.bio.help}
              </p>

              <textarea
                value={values.bio[currentLocale]}
                onChange={(event) =>
                  updateLocalizedField("bio", event.target.value)
                }
                maxLength={300}
                rows={5}
                className={`${inputClassName} resize-y`}
              />
            </div>
          </section>

          {/* 3. About Me */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8">
            <div className="mb-7 flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                {profile.sections.about}
              </h2>
            </div>

            <Field
              id="profile-editorial-headline"
              label={profile.fields.editorialHeadline.label}
              description={profile.fields.editorialHeadline.help}
            >
              <input
                id="profile-editorial-headline"
                type="text"
                maxLength={255}
                value={values.editorialHeadline[currentLocale]}
                onChange={(event) =>
                  updateLocalizedField("editorialHeadline", event.target.value)
                }
                className={inputClassName}
              />
            </Field>

            <div className="mt-5">
              <Field
                id="profile-philosophy"
                label={profile.fields.philosophy.label}
                description={profile.fields.philosophy.help}
              >
                <textarea
                  id="profile-philosophy"
                  value={values.philosophy[currentLocale]}
                  onChange={(event) =>
                    updateLocalizedField("philosophy", event.target.value)
                  }
                  rows={7}
                  className={`${inputClassName} resize-y`}
                />
              </Field>
            </div>
          </section>

          {/* 4. Projects Button */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8">
            <div className="mb-7 flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                {profile.sections.projects}
              </h2>
            </div>

            <div className="rounded-lg bg-surface-container-low p-4">
              <Field
                id="profile-cta-label"
                label={profile.editorial.primaryCta.title}
                description={profile.editorial.primaryCta.labelHelp}
              >
                <input
                  id="	profile-cta-label"
                  type="text"
                  maxLength={100}
                  value={values.primaryCtaLabel[currentLocale]}
                  onChange={(event) =>
                    updateLocalizedField("primaryCtaLabel", event.target.value)
                  }
                  className={inputClassName}
                />
              </Field>

              <div className="mt-4">
                <Field
                  id="profile-cta-target"
                  label={profile.editorial.primaryCta.targetLabel}
                  description={profile.editorial.primaryCta.targetHelp}
                >
                  <input
                    id="profile-cta-target"
                    type="text"
                    maxLength={500}
                    dir="ltr"
                    value={values.primaryCtaTarget}
                    onChange={(event) =>
                      updateSharedField("primaryCtaTarget", event.target.value)
                    }
                    placeholder={profile.editorial.primaryCta.targetPlaceholder}
                    className={inputClassName}
                  />
                </Field>
              </div>

              <div className="mt-5 border-t border-outline-variant/30 pt-4">
                <p className={metaLabelClassName}>
                  {profile.editorial.primaryCta.previewLabel}
                </p>

                <div className="mt-3">
                  <a
                    href={values.primaryCtaTarget || "#projects"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary"
                  >
                    {values.primaryCtaLabel[currentLocale] ||
                      profile.editorial.primaryCta.label}
                  </a>
                </div>
              </div>
            </div>
          </section>


          {/* 5. Resume Button */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest p-6 shadow-sm dark:border-outline-variant/30 sm:p-8">
            <div className="mb-7 flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-full bg-primary" />
              <h2 className="font-headline-sm text-[20px] leading-7 text-on-surface">
                {profile.sections.resume}
              </h2>
            </div>

            <Field
              id="profile-resume-label"
              label={profile.editorial.resume.title}
              description={profile.editorial.resume.labelHelp}
            >
              <input
                id="profile-resume-label"
                type="text"
                maxLength={100}
                dir="ltr"
                value={values.resumeLabel[currentLocale]}
                onChange={(event) =>
                  updateLocalizedField("resumeLabel", event.target.value)
                }
                className={inputClassName}
              />
            </Field>

            <div className="mt-5 rounded-lg bg-surface-container-low p-4">
              <p className={metaLabelClassName}>
                {profile.editorial.resume.fileLabel}
              </p>

              {values.resumeFilePath ? (
                <>
                  <p className="mt-2 break-all text-sm text-on-surface">
                    {values.resumeFilePath}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-on-surface-variant">
                    {profile.editorial.resume.fileConfigured}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-on-surface-variant">
                  {profile.editorial.resume.fileMissing}
                </p>
              )}
            </div>

            <div className="mt-4">
              <label
                className="mb-2 block font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant"
              >
                {locale === "ar" ? "رفع سيرة ذاتية جديدة" : "Upload a new CV"}
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="profile-resume-upload"
                  className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 text-sm font-medium text-on-surface transition-colors hover:border-primary hover:bg-surface-container-low focus-within:ring-2 focus-within:ring-primary/30 ${isUploadingResume
                    ? "pointer-events-none cursor-not-allowed opacity-50"
                    : ""
                    }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>

                  {isUploadingResume
                    ? locale === "ar"
                      ? "جارٍ الرفع..."
                      : "Uploading..."
                    : locale === "ar"
                      ? "اختر ملف PDF"
                      : "Upload CV"}
                </label>

                <input
                  id="profile-resume-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleResumeUpload}
                  disabled={isUploadingResume}
                  className="sr-only"
                />

                <span className="text-xs text-on-surface-variant">
                  {locale === "ar"
                    ? "PDF فقط، بحد أقصى 5 ميغابايت."
                    : "PDF only, maximum 5 MB."}
                </span>
              </div>
            </div>

            <div className="mt-3">
              <a
                href={values.resumeFilePath || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!values.resumeFilePath}
                onClick={(event) => {
                  if (!values.resumeFilePath) event.preventDefault();
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 text-sm font-medium text-on-surface transition-colors hover:border-primary hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                {values.resumeLabel[currentLocale] ||
                  profile.editorial.resume.label}
                <span className="material-symbols-outlined text-[16px]">
                  download
                </span>
              </a>
            </div>
          </section>
        </div>

        {/* Right column */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Preview */}
          <section className="profile-card rounded-xl border border-transparent bg-surface-container-lowest dark:border-outline-variant/30 p-6 shadow-sm   admin-dashboard-enter admin-dashboard-enter-delay-2">
            <div className="mb-5 flex items-center justify-between">
              <span className={metaLabelClassName}>
                {profile.preview.title}
              </span>

              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            </div>

            <div className="relative overflow-hidden rounded-lg bg-surface-container-low">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(59,130,246,0.18),transparent_45%)]" />
              <div className="relative flex aspect-[4/3] flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="font-label-tech text-[9px] uppercase tracking-wider text-on-surface-variant">
                    /hero
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                </div>

                <div className="text-center">
                  <div className="mx-auto h-24 w-24 overflow-hidden rounded-full bg-surface-container-high">
                    <Image
                      src={
                        failedProfileImagePath ===
                          getSafeProfileImagePath(values.profileImagePath)
                          ? DEFAULT_PROFILE_IMAGE_PATH
                          : getSafeProfileImagePath(values.profileImagePath)
                      }
                      alt={values.fullName[currentLocale] || "Profile"}
                      width={96}
                      height={96}
                      onError={() =>
                        setFailedProfileImagePath(
                          getSafeProfileImagePath(values.profileImagePath),
                        )
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <p className="mt-3 text-title-sm font-semibold text-on-surface">
                    {values.fullName[currentLocale]}
                  </p>

                  <p className="mt-1 font-label-tech text-[9px] uppercase tracking-wider text-on-surface-variant">
                    {values.eyebrow[currentLocale]}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-outline-variant/30 pt-3">
                  <span className="font-label-tech text-[9px] uppercase tracking-wider text-on-surface-variant">
                    {profile.preview.publicHeroLabel}
                  </span>

                  <span className="font-label-tech text-[9px] text-primary">
                    {profile.preview.activeLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-surface-container-low p-4">
              <div className="flex items-center justify-between">
                <span className={metaLabelClassName}>
                  {profile.preview.statusLabel}
                </span>

                <span className="rounded bg-secondary-container px-2 py-1 font-label-tech text-[9px] uppercase text-on-secondary-container">
                  {profile.preview.status}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-label-tech text-[10px] text-on-surface-variant">
                  {profile.preview.publicRouteLabel}
                </span>

                <span className="font-label-tech text-[10px] text-on-surface">
                  {profile.preview.publicRoute}
                </span>
              </div>
            </div>


            <div className="mt-5">
              <Field
                id="profile-image-path"
                label={profile.fields.profileImage.label}
                description={profile.fields.profileImage.help}
              >
                <input
                  id="profile-image-path"
                  type="text"
                  maxLength={500}
                  value={values.profileImagePath}
                  onChange={(event) =>
                    updateSharedField("profileImagePath", event.target.value)
                  }
                  placeholder={profile.fields.profileImage.placeholder}
                  className={inputClassName}
                  dir="ltr"
                />
              </Field>
            </div>

            {/* Profile Image Upload */}
            <div className="mt-5 border-t border-outline-variant/30 pt-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    {locale === "ar" ? "الصورة الشخصية" : "Profile Image"}
                  </p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    {locale === "ar"
                      ? "JPEG أو PNG، بحد أقصى 5 ميغابايت."
                      : "JPEG or PNG, maximum 5 MB."}
                  </p>
                </div>

                <label
                  htmlFor="profile-image-upload"
                  className={`inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 text-sm font-medium text-on-surface transition-colors hover:border-primary hover:bg-surface-container-low focus-within:ring-2 focus-within:ring-primary/30 ${isUploadingProfileImage
                    ? "pointer-events-none cursor-not-allowed opacity-50"
                    : ""
                    }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    upload
                  </span>
                  {isUploadingProfileImage
                    ? locale === "ar"
                      ? "جارٍ الرفع..."
                      : "Uploading..."
                    : locale === "ar"
                      ? "تغيير الصورة"
                      : "Change image"}
                </label>

                <input
                  id="profile-image-upload"
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleProfileImageUpload}
                  disabled={isUploadingProfileImage}
                  className="sr-only"
                />
              </div>
            </div>
          </section>

          {/* Public render target */}
          <section className="rounded-xl bg-surface-container-low p-6  admin-dashboard-enter admin-dashboard-enter-delay-3">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[18px] text-primary"
              >
                info
              </span>

              <div>
                <span className="font-label-tech text-[10px] uppercase tracking-wider text-primary">
                  {profile.renderTarget.title}
                </span>

                <p className="mt-2 text-body-sm leading-6 text-on-surface-variant">
                  {profile.renderTarget.description}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>


      {loadError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-6 rounded-xl border border-error/30 bg-surface-container-lowest p-4 text-sm text-error"
        >
          {loadError}
        </div>
      )}

      <AdminNotification
        notification={notification}
        locale={locale === "ar" ? "ar" : "en"}
        onDismiss={dismissNotification}
      />

      {/* Save bar */}
      <div className="sticky bottom-4 z-30 mt-10 rounded-xl bg-surface-container-lowest/90 p-4 shadow-xl backdrop-blur-md  admin-dashboard-enter admin-dashboard-enter-delay-3">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
            <span
              className={`h-1.5 w-1.5 rounded-full ${hasChanges ? "bg-primary" : "bg-on-surface-variant"
                }`}
            />

            {hasChanges
              ? profile.saveBar.unsaved
              : profile.saveBar.saved}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasChanges || isLoading || isSaving || isUploadingResume || isUploadingProfileImage}
              onClick={handleRevert}
              className="rounded-lg bg-surface-container px-4 py-2.5 font-label-tech text-[10px] uppercase tracking-wider text-on-surface transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-40"
            >
              {profile.saveBar.revert}
            </button>

            <button
              type="button"
              disabled={
                !hasLoadedProfile ||
                !hasChanges ||
                isLoading ||
                isSaving ||
                isUploadingResume ||
                isUploadingProfileImage
              }
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-label-tech text-[10px] uppercase tracking-wider text-on-primary transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px]"
              >
                save
              </span>

              {isLoading
                ? profile.saveBar.loading
                : isSaving
                  ? profile.saveBar.saving
                  : profile.saveBar.save}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

function Field({
  id,
  label,
  description,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={metaLabelClassName}>
        {label}
      </label>

      {description && (
        <p className="mt-1 text-xs leading-5 text-on-surface-variant">
          {description}
        </p>
      )}

      <div className="mt-2">{children}</div>
    </div>
  );
}

const inputClassName =
  "profile-field w-full rounded-md border border-transparent bg-surface-container-low dark:border-outline-variant/20 px-3 py-2.5 text-body-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant focus:border-primary focus:bg-surface-container-lowest";

const metaLabelClassName =
  "font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant";
