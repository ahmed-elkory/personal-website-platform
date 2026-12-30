"use client";

import { useParams } from "next/navigation";
import ErrorState from "@/components/ui/ErrorState";
import { ar } from "@/lib/i18n/ar";
import { en } from "@/lib/i18n/en";
import { locales, type Locale } from "@/lib/i18n/config";

type LocaleErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function LocaleError({
  reset,
}: LocaleErrorProps) {
  const params = useParams<{ locale: string }>();

  const locale: Locale = locales.includes(params.locale as Locale)
    ? (params.locale as Locale)
    : "en";

  const translations = locale === "ar" ? ar.errors : en.errors;

  return (
    <ErrorState
      title={translations.title}
      description={translations.description}
      retryLabel={translations.retry}
      homeLabel={translations.home}
      locale={locale}
      onRetry={reset}
      homeHref={`/${locale}`}
    />
  );
}