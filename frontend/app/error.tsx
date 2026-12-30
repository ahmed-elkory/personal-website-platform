"use client";

import ErrorState from "@/components/ui/ErrorState";
import { en } from "@/lib/i18n/en";

type RootErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RootError({
  reset,
}: RootErrorProps) {
  const translations = en.errors;

  return (
    <ErrorState
      title={translations.title}
      description={translations.description}
      retryLabel={translations.retry}
      homeLabel={translations.home}
      locale="en"
      onRetry={reset}
      homeHref="/en"
    />
  );
}