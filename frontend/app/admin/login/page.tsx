// app/admin/login/page.tsx

"use client";

import Link from "next/link";

import { adminTranslations } from "@/lib/i18n/admin";
import { useState, type FormEvent } from "react";
import { login } from "@/lib/api/browser-auth";
import { useLoginLocale } from "./LoginLocaleProvider";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { locale, setLocale } = useLoginLocale();
  const [showPassword, setShowPassword] = useState(false);





  const translations = adminTranslations[locale];


  const direction = locale === "ar" ? "rtl" : "ltr";
  const publicUrl = locale === "ar" ? "/ar" : "/en";

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");

    root.classList.add("[&_*]:!transition-none");
    root.classList.toggle("dark", next);

    localStorage.setItem("theme", next ? "dark" : "light");
    document.cookie = `theme=${next ? "dark" : "light"
      }; path=/; max-age=31536000; samesite=lax`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("[&_*]:!transition-none");
      });
    });
  };


  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await login(email.trim(), password);

      if (!result.authenticated) {
        throw new Error("Authentication was not confirmed.");
      }

      // Navigate to the protected route after successful authentication.
window.location.assign("/admin");
    } catch (error: unknown) {
      const status =
        typeof error === "object" &&
          error !== null &&
          "status" in error
          ? error.status
          : undefined;

      setErrorMessage(
        status === 401
          ? translations.login.invalidCredentials
          : translations.login.loginFailed
      );

      setIsSubmitting(false);
    }
  };

  return (
    <main
      dir={direction}
      className="min-h-screen w-full bg-background text-on-background"
    >
      <div className="flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-6">
        <div className="flex w-full max-w-[460px] flex-col items-center">

          {/* System Context */}
          <div
            className={`mb-6 flex items-center gap-2 text-on-surface-variant ${direction === "rtl" ? "flex-row-reverse" : ""
              }`}
          >





          </div>

          {/* Login Card */}
          <div className="w-full overflow-hidden rounded-xl bg-surface-container-lowest shadow-xl shadow-on-surface/[0.04]">

            {/* Brand Header */}
            <div className="flex items-center justify-between bg-surface-container-low/40 px-6 py-4 sm:px-8">
              <Link
                href="/"
                className="font-headline-sm tracking-tight text-on-surface transition-colors hover:text-primary"
              >
                MYPORTFOLIO
              </Link>

              <div className="flex items-center gap-1.5 rounded bg-secondary-container/70 px-2.5 py-1 text-on-secondary-container">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[14px] leading-none text-primary"
                >
                  terminal
                </span>

                <span className="font-label-tech text-[11px] uppercase tracking-widest">
                  {translations.login.architecture}
                </span>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6 sm:p-8">

              {/* Heading */}
              <div className="mb-8">
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-4 w-1.5 rounded-DEFAULT bg-primary-container" />

                  <h1
                    className={`flex-1 font-headline-md text-headline-md text-on-surface ${direction === "rtl" ? "text-right" : "text-left"
                      }`}
                  >
                    {translations.login.title}
                  </h1>
                </div>

                <p className="pl-3.5 text-body-md text-on-surface-variant rtl:pr-3.5 rtl:pl-0">
                  {translations.login.description}
                </p>
              </div>

              {/* Form */}
              <form
                className="space-y-6"
                onSubmit={handleSubmit}
              >
                {/* Email */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-email"
                      className="font-label-tech text-[12px] uppercase tracking-wider text-on-surface-variant"
                    >
                      {translations.login.email}
                    </label>


                  </div>

                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    autoCapitalize="none"
                    placeholder="admin@myportfolio.com"
                    className="w-full rounded-lg bg-surface-container-lowest px-3.5 py-2.5 text-body-md text-on-surface shadow-sm outline-none ring-1 ring-outline-variant/30 transition-all placeholder:text-outline-variant focus:bg-surface-bright focus:ring-primary"
                  />
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="font-label-tech text-[12px] uppercase tracking-wider text-on-surface-variant"
                    >
                      {translations.login.password}
                    </label>


                  </div>

                  <div className="relative">
                    <input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      id="admin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder="••••••••••••"
                      className={`w-full rounded-lg bg-surface-container-lowest px-3.5 py-2.5 text-body-md text-on-surface shadow-sm outline-none ring-1 ring-outline-variant/30 transition-all placeholder:text-outline-variant focus:bg-surface-bright focus:ring-primary ${direction === "rtl" ? "pl-11" : "pr-11"
                        }`}
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? translations.login.hidePassword
                          : translations.login.showPassword
                      }
                      onClick={() => setShowPassword((value) => !value)}
                      className={`absolute top-1/2 flex -translate-y-1/2 items-center justify-center p-1 text-outline transition-colors hover:text-on-surface ${direction === "rtl" ? "left-3" : "right-3"
                        }`}
                    >
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-[18px]"
                      >
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <p role="alert" className="text-sm text-error">
                    {errorMessage}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-6 py-3 font-headline-sm text-[15px] text-on-primary shadow-md transition-all duration-200 hover:bg-primary hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {isSubmitting
                      ? translations.login.signingIn
                      : translations.login.signIn}
                  </span>

                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  >
                    arrow_forward
                  </span>
                </button>
              </form>
            </div>
          </div>

          {/* Footer Navigation */}
          <div className="mt-6 flex flex-col items-center gap-2 text-center">
            <span className="text-body-sm text-on-surface-variant">
              {translations.login.authorized}
            </span>

            <Link
              href={publicUrl}
              className="inline-flex items-center gap-1 pt-1 font-label-tech text-[12px] text-primary transition-colors hover:text-on-primary-fixed-variant"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[14px]"
              >
                {direction === "rtl" ? "arrow_forward" : "arrow_back"}
              </span>

              <span>{translations.login.backToWebsite}</span>
            </Link>
          </div>

          {/* Controls */}
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const nextLocale = locale === "en" ? "ar" : "en";

                document.cookie = `admin-locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
                localStorage.setItem("admin-locale", nextLocale);

                setLocale(nextLocale);
              }}
              className="rounded-DEFAULT px-2.5 py-1.5 font-label-tech text-[11px] text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
            >
              {locale.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={translations.toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-DEFAULT text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[18px]"
              >
                dark_mode
              </span>
            </button>
          </div>

          {/* Telemetry */}
          <div className="mt-8 flex max-w-[380px] flex-wrap items-center justify-center gap-x-3 gap-y-2 font-label-tech text-[11px] text-outline">


            <span className="h-1 w-1 rounded-full bg-outline-variant" />



            <span className="h-1 w-1 rounded-full bg-outline-variant" />

            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />

            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
