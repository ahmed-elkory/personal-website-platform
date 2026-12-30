"use client";

import Link from "next/link";

type ErrorStateProps = {
  title: string;
  description: string;
  retryLabel?: string;
  homeLabel?: string;
  locale: "en" | "ar";
  onRetry?: () => void;
  homeHref?: string;
  role?: "alert" | "status";
};

export default function ErrorState({
  title,
  description,
  retryLabel,
  homeLabel,
  locale,
  onRetry,
  homeHref,
  role = "alert",
}: ErrorStateProps) {
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <div
      lang={locale}
      dir={direction}
      className="flex min-h-[60vh] items-center justify-center px-6 py-16"
    >
      <section
        role={role}
        aria-labelledby="error-title"
        aria-describedby="error-description"
        className="w-full max-w-xl rounded-2xl border border-border bg-surface-container-lowest p-8 text-center shadow-sm sm:p-12"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-error-container text-error"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>

        <h1
          id="error-title"
          className="text-2xl font-semibold text-foreground sm:text-3xl"
        >
          {title}
        </h1>

        <p
          id="error-description"
          className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base"
        >
          {description}
        </p>

        {(onRetry || (homeHref && homeLabel)) && (
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {onRetry && retryLabel && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {retryLabel}
              </button>
            )}

            {homeHref && homeLabel && (
              <Link
                href={homeHref}
                className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {homeLabel}
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}