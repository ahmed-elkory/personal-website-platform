"use client";

import { useSyncExternalStore } from "react";
import ErrorState from "@/components/ui/ErrorState";
import { adminTranslations } from "@/lib/i18n/admin";
import type { AdminLocale } from "@/lib/i18n/admin";

type AdminPanelErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

function getLocaleSnapshot(): AdminLocale {
  const localeCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("admin-locale="));

  return localeCookie?.split("=")[1] === "ar" ? "ar" : "en";
}

function subscribe() {
  return () => {};
}

export default function AdminPanelError({
  reset,
}: AdminPanelErrorProps) {
  const locale = useSyncExternalStore<AdminLocale>(
  subscribe,
  getLocaleSnapshot,
  (): AdminLocale => "en",
);

  const translations = adminTranslations[locale].errors;

  return (
    <ErrorState
      title={translations.title}
      description={translations.description}
      retryLabel={translations.retry}
      homeLabel={translations.home}
      locale={locale}
      onRetry={reset}
      homeHref="/admin/login"
    />
  );
}