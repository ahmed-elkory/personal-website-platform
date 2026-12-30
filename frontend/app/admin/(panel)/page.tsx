// app/admin/(panel)/page.tsx

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminLocale } from "@/lib/i18n/AdminLocaleContext";
import { getAdminProjects, type AdminProject } from "@/lib/api/projects";
import {
  getAdminExperiences,
  type AdminExperience,
} from "@/lib/api/admin-experiences";

import { getAdminProfile } from "@/lib/api/admin-profile";
import type { AdminProfileResponse } from "@/lib/api/types";

export default function AdminDashboardPage() {
  const { locale, translations } = useAdminLocale();
  const dashboard = translations.dashboardPage;

  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [experiences, setExperiences] = useState<AdminExperience[]>([]);

  const [profile, setProfile] = useState<AdminProfileResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadDashboard() {
      setIsLoading(true);
      setLoadError(null);

      const results = await Promise.allSettled([
        getAdminProjects(),
        getAdminExperiences(),
        getAdminProfile(),
      ]);

      if (!isActive) return;

      const [projectsResult, experiencesResult, profileResult] = results;

      if (projectsResult.status === "fulfilled") {
        setProjects(projectsResult.value);
      }

      if (experiencesResult.status === "fulfilled") {
        setExperiences(experiencesResult.value);
      }

      if (profileResult.status === "fulfilled") {
        setProfile(profileResult.value);
      }

      if (
        projectsResult.status === "rejected" ||
        experiencesResult.status === "rejected" ||
        profileResult.status === "rejected"
      ) {
        setLoadError("Some dashboard data could not be loaded.");
      }

      setIsLoading(false);
    }

    loadDashboard();

    return () => {
      isActive = false;
    };
  }, [loadAttempt]);


  const publishedProjects = projects.filter((project) => project.published);

  const featuredProject = [...publishedProjects]
    .filter((project) => project.featured)
    .sort((a, b) => a.order - b.order)[0];

  const latestExperience = [...experiences].sort((a, b) => {
    // Current positions always take priority.
    if (a.isCurrent !== b.isCurrent) {
      return a.isCurrent ? -1 : 1;
    }

    // For previous positions, compare their end dates.
    const dateA = Date.parse(
      `${a.endDate || a.startDate} 1`,
    );

    const dateB = Date.parse(
      `${b.endDate || b.startDate} 1`,
    );

    return dateB - dateA;
  })[0];

  const publicUrl = locale === "ar" ? "/ar" : "/en";

  return (
    <div className="admin-dashboard min-h-screen w-full bg-background px-margin-mobile py-space-lg pb-28 lg:px-margin-desktop">

      {/* Page Header */}
      <section className="mb-12 admin-dashboard-enter ">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />

          <span className="font-label-tech text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">
            {dashboard.eyebrow}
          </span>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-background">
              {dashboard.welcome}{" "}
              {locale === "ar"
                ? profile?.fullNameAr || profile?.fullNameEn || ""
                : profile?.fullNameEn || profile?.fullNameAr || ""}
            </h1>

            <p className="mt-2 max-w-2xl text-body-md text-on-surface-variant">
              {dashboard.description}
            </p>
          </div>


        </div>
      </section>

      {/* Quick Actions */}
      <section className="mb-12 rounded-xl bg-surface-container-lowest p-4 shadow-sm sm:p-5 admin-dashboard-enter admin-dashboard-enter-delay-1">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 font-label-tech text-[11px] uppercase tracking-wider text-on-primary-container transition-colors hover:bg-primary hover:text-on-primary"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[17px]"
              >
                add_circle
              </span>

              {dashboard.newProject}
            </Link>

            <Link
              href="/admin/experience"
              className="inline-flex items-center gap-2 rounded-lg bg-secondary-container px-4 py-2.5 font-label-tech text-[11px] uppercase tracking-wider text-on-secondary-container transition-colors hover:bg-surface-container-high"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[17px]"
              >
                add
              </span>

              {dashboard.newExperience}
            </Link>

            <Link
              href="/admin/profile"
              className="inline-flex items-center gap-2 rounded-lg bg-secondary-container px-4 py-2.5 font-label-tech text-[11px] uppercase tracking-wider text-on-secondary-container transition-colors hover:bg-surface-container-high"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[17px]"
              >
                tune
              </span>

              {dashboard.updateProfile}
            </Link>
          </div>
          <Link
            href={publicUrl}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-secondary-container px-4 py-2.5 font-label-tech text-[11px] uppercase tracking-wider text-on-secondary-container transition-colors hover:bg-primary-container hover:text-on-primary-container"
          >
            <span>{dashboard.viewPublicSite}</span>

            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[16px]"
            >
              arrow_outward
            </span>
          </Link>
        </div>
      </section>

      {/* Modules */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">

        {/* Projects */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-shadow hover:shadow-md admin-dashboard-enter admin-dashboard-enter-delay-2">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-DEFAULT bg-primary" />

              <span className="font-label-tech text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
                {dashboard.moduleLabels[0]}
              </span>
            </div>

            <span className="rounded bg-primary-container px-2 py-1 font-label-tech text-[10px] uppercase tracking-wider text-on-primary-container">
              {dashboard.projects.status}
            </span>
          </div>

          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {dashboard.projects.title}
          </h2>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display-hero text-headline-lg font-bold tracking-tight text-on-surface">
              {isLoading ? "—" : publishedProjects.length}
            </span>

            <span className="text-body-md text-secondary">
              {dashboard.projects.countLabel}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-1 rounded-lg bg-surface-container-low p-4">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
              {dashboard.projects.featured}
            </span>

            <div className="mt-2 flex flex-col gap-1">
              <span className="text-body-md font-medium text-on-surface">
                {isLoading
                  ? "—"
                  : featuredProject
                    ? locale === "ar"
                      ? featuredProject.titleAr || featuredProject.title
                      : featuredProject.title
                    : dashboard.noFeaturedProject}
              </span>

              <span className="font-label-tech text-[10px] text-on-surface-variant">
                {featuredProject?.technologies.join(" / ") || "—"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-outline-variant/30 pt-4">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-outline">
              {dashboard.projectsSection}
            </span>

            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 font-label-tech text-[11px] text-primary transition-colors hover:text-on-primary-fixed-variant"
            >
              {dashboard.projects.manage}

              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px]"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </article>

        {/* Experience */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-shadow hover:shadow-md  admin-dashboard-enter admin-dashboard-enter-delay-3">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-DEFAULT bg-tertiary" />

              <span className="font-label-tech text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
                {dashboard.moduleLabels[1]}
              </span>
            </div>

            <span className="rounded bg-secondary-container px-2 py-1 font-label-tech text-[10px] uppercase tracking-wider text-on-secondary-container">
              {dashboard.experience.status}
            </span>
          </div>

          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {dashboard.experience.title}
          </h2>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display-hero text-headline-lg font-bold tracking-tight text-on-surface">
              {isLoading ? "—" : experiences.length}
            </span>

            <span className="text-body-md text-secondary">
              {dashboard.experience.countLabel}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-1 rounded-lg bg-surface-container-low p-4">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
              {dashboard.experience.latest}
            </span>

            <div className="mt-2 flex flex-col gap-1">
              <span className="text-body-md font-medium text-on-surface">
                {isLoading
                  ? "—"
                  : latestExperience
                    ? locale === "ar"
                      ? latestExperience.company.ar || latestExperience.company.en
                      : latestExperience.company.en
                    : locale === "ar"
                      ? dashboard.noExperience
                      : dashboard.noExperience}
              </span>

              <span className="font-label-tech text-[10px] text-on-surface-variant">
                {latestExperience
                  ? locale === "ar"
                    ? latestExperience.title.ar || latestExperience.title.en
                    : latestExperience.title.en
                  : "—"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-outline-variant/30 pt-4">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-outline">
              {dashboard.experienceSection}
            </span>

            <Link
              href="/admin/experience"
              className="inline-flex items-center gap-1 font-label-tech text-[11px] text-primary transition-colors hover:text-on-primary-fixed-variant"
            >
              {dashboard.experience.manage}

              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px]"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </article>

        {/* Profile */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-shadow hover:shadow-md  admin-dashboard-enter admin-dashboard-enter-delay-4">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-DEFAULT bg-on-surface-variant" />

              <span className="font-label-tech text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
                {dashboard.moduleLabels[2]}
              </span>
            </div>

            <span className="rounded bg-secondary-container px-2 py-1 font-label-tech text-[10px] uppercase tracking-wider text-on-secondary-container">
              {dashboard.profile.status}
            </span>
          </div>

          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {dashboard.profile.title}
          </h2>

          <p className="mt-2 text-body-sm text-on-surface-variant">
            {locale === "ar"
              ? profile?.bioAr || profile?.bioEn || dashboard.profile.description
              : profile?.bioEn || profile?.bioAr || dashboard.profile.description}
          </p>

          <div className="mt-6 flex flex-col gap-3 rounded-lg bg-surface-container-low p-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">
                verified
              </span>

              <span className="text-body-sm font-medium text-on-surface">
                {locale === "ar"
                  ? profile?.headlineAr || profile?.headlineEn || "—"
                  : profile?.headlineEn || profile?.headlineAr || "—"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end border-t border-outline-variant/30 pt-4">
            <Link
              href="/admin/profile"
              className="inline-flex items-center gap-1 font-label-tech text-[11px] text-primary transition-colors hover:text-on-primary-fixed-variant"
            >
              {dashboard.profile.manage}

              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px]"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </article>

        {/* Contact */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-8 shadow-sm transition-shadow hover:shadow-md  admin-dashboard-enter admin-dashboard-enter-delay-5">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1.5 rounded-DEFAULT bg-primary" />

              <span className="font-label-tech text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
                {dashboard.moduleLabels[3]}
              </span>
            </div>

            <span className="rounded bg-secondary-container px-2 py-1 font-label-tech text-[10px] uppercase tracking-wider text-on-secondary-container">
              {dashboard.contact.status}
            </span>
          </div>

          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {dashboard.contact.title}
          </h2>

          <p className="mt-2 text-body-sm text-on-surface-variant">
            {dashboard.contact.description}
          </p>

          <div className="mt-5 rounded-lg bg-surface-container-low p-4">
            <span className="font-label-tech text-[10px] uppercase tracking-wider text-on-surface-variant">
              {dashboard.contactSection}
            </span>

            <p className="mt-2 text-body-sm text-on-surface">
              {dashboard.contactDescription}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-end border-t border-outline-variant/30 pt-4">
            <Link
              href="/admin/contact"
              className="inline-flex items-center gap-1 font-label-tech text-[11px] text-primary transition-colors hover:text-on-primary-fixed-variant"
            >
              {dashboard.contact.manage}

              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px]"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </article>
      </section>

      {(isLoading || loadError) && (
        <div
          className="mb-6 rounded-lg bg-surface-container-low p-4 text-body-sm text-on-surface-variant"
          role={loadError ? "alert" : "status"}
        >
          {isLoading ? (
            dashboard.loading
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {dashboard.loadError}
              </span>

              <button
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                className="font-label-tech text-primary hover:underline"
              >
                {dashboard.retry}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Architecture Note */}
      <section className="mt-6 rounded-xl bg-surface-container-low p-6 shadow-sm  admin-dashboard-enter admin-dashboard-enter-delay-5">
        <div className="flex flex-col gap-3">
          <span className="font-label-tech text-[10px] uppercase tracking-[0.16em] text-on-surface-variant">
            {dashboard.architecture.label}
          </span>

          <p className="max-w-4xl text-body-sm leading-6 text-on-surface-variant">
            {dashboard.architecture.text}
          </p>
        </div>
      </section>

    </div>
  );
}