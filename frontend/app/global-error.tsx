"use client";

import { useEffect } from "react";
import ErrorState from "@/components/ui/ErrorState";
import { en } from "@/lib/i18n/en";

import "./globals.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({
  reset,
}: GlobalErrorProps) {
  const translations = en.errors;

  useEffect(() => {
    const themeCookie = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("theme="));

    const theme = themeCookie?.split("=")[1];

    document.documentElement.classList.toggle(
      "dark",
      theme === "dark",
    );
  }, []);

  return (
    <html lang="en" dir="ltr">
      <body>
        <ErrorState
          title={translations.title}
          description={translations.description}
          retryLabel={translations.retry}
          homeLabel={translations.home}
          locale="en"
          onRetry={reset}
          homeHref="/en"
        />
      </body>
    </html>
  );
}