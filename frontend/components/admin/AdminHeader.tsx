
// AdminHeader 


"use client";

import { useTheme } from "@/components/providers/ThemeProvider";

import type { AdminTranslations } from "@/lib/i18n/admin";

type AdminHeaderProps = {
  locale: "en" | "ar";
  translations: AdminTranslations;
  onLocaleChange: (locale: "en" | "ar") => void;
  onMenuClick: () => void;
};

function ThemeButton({
  translations,
}: {
  translations: AdminTranslations;
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={translations.toggleTheme}
      className="flex h-9 w-9 items-center justify-center rounded-DEFAULT text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
    >
      <span
        aria-hidden="true"
        className="material-symbols-outlined text-[20px]"
      >
        {theme === "dark" ? "dark_mode" : "light_mode"}
      </span>
    </button>
  );
}
export default function AdminHeader({
  locale,
  translations,
  onLocaleChange,
  onMenuClick,
}: AdminHeaderProps) {
  return (
    <header
      className={`fixed left-0 right-0 top-0 z-30 h-16 border-b border-outline-variant/50 bg-surface-container-lowest/95 backdrop-blur-xl ${
        locale === "ar" ? "lg:right-64" : "lg:left-64"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between px-4 lg:px-6">
        {/* Left side */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={translations.openNavigation}
            className="flex h-9 w-9 items-center justify-center rounded-DEFAULT text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary lg:hidden"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[22px]"
            >
              menu
            </span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              PORTFOLIO //
            </span>

            <span className="text-lg font-semibold text-on-surface">
              {translations.adminArea}
            </span>
          </div>
        </div>

        {/* Right side: language and theme controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => onLocaleChange(locale === "en" ? "ar" : "en")}
            aria-label={translations.switchLanguage}
            className="flex h-9 min-w-9 items-center justify-center rounded-DEFAULT px-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
          >
            {locale.toUpperCase()}
          </button>

          <ThemeButton translations={translations} />
        </div>
      </div>
    </header>
  );
}
