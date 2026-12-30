// AdminSidebar


"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/api/browser-auth";
import { useState } from "react";
import type { AdminTranslations } from "@/lib/i18n/admin";


type AdminSidebarProps = {
  locale: "en" | "ar";
  isMobileOpen: boolean;
  translations: AdminTranslations;
  onMobileClose: () => void;
};

export default function AdminSidebar({
  locale,
  isMobileOpen,
  translations,
  onMobileClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const isDevelopment = process.env.NODE_ENV === "development";
  const isTest = process.env.NODE_ENV === "test";



  const environmentLabel =
    locale === "ar"
      ? isDevelopment
        ? "تطوير"
        : isTest
          ? "اختبار"
          : "إنتاج"
      : isDevelopment
        ? "Development"
        : isTest
          ? "Test"
          : "Production";

  const navigation = [
    {
      label: translations.dashboard,
      href: "/admin",
      icon: "dashboard",
    },
    {
      label: translations.profile,
      href: "/admin/profile",
      icon: "person",
    },
    {
      label: translations.experience,
      href: "/admin/experience",
      icon: "work_history",
    },
    {
      label: translations.projects,
      href: "/admin/projects",
      icon: "terminal",
    },
    {
      label: translations.contact,
      href: "/admin/contact",
      icon: "alternate_email",
    },
  ];


  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError(false);

    try {
      await logout();

      onMobileClose();

      // Navigate to the login route after the session is invalidated.
window.location.assign("/admin/login");
    } catch {
      setLogoutError(true);
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          aria-label={translations.closeNavigation}
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 z-50 flex w-64 flex-col border-r border-outline-variant/50 bg-surface-container-lowest transition-transform duration-200 ease-out ${locale === "ar"
            ? "right-0 border-l border-r-0 lg:translate-x-0"
            : "left-0 lg:translate-x-0"
          } ${isMobileOpen
            ? "translate-x-0"
            : locale === "ar"
              ? "translate-x-full"
              : "-translate-x-full"
          }`}
      >
        {/* Branding */}
        <div className="px-6 py-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-lg font-bold tracking-tight text-on-surface">
                MYPORTFOLIO
              </div>

              <div className="mt-1 text-xs text-on-surface-variant">
                {locale === "ar" ? "إدارة المحفظة" : "Portfolio Administration"}
              </div>
            </div>

            <button
              type="button"
              onClick={onMobileClose}
              aria-label={translations.closeNavigation}
              className="flex h-8 w-8 items-center justify-center rounded-DEFAULT text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary lg:hidden"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[20px]"
              >
                close
              </span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3">
          <div className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-on-surface-variant">
            {translations.navigation}
          </div>

          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={onMobileClose}
                  className={`flex items-center gap-2 rounded-DEFAULT px-3 py-2 text-sm transition-colors ${isActive
                      ? "bg-surface-container text-primary font-medium"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[18px]"
                  >
                    {item.icon}
                  </span>

                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom actions */}
        <div className="border-t border-outline-variant/50 p-3">
          <Link
            href={`/${locale}`}
            onClick={onMobileClose}
            className="flex items-center justify-between rounded-DEFAULT px-3 py-2 text-sm text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
          >
            <span>{translations.viewPortfolio}</span>

            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[16px]"
            >
              open_in_new
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className="mt-1 flex w-full items-center justify-between rounded-DEFAULT px-3 py-2 text-sm text-red-600 transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400"
          >
            <span>
              {isLoggingOut
                ? locale === "ar"
                  ? "جارٍ تسجيل الخروج..."
                  : "Logging out..."
                : translations.logout}
            </span>

            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[16px]"
            >
              logout
            </span>
          </button>

          {logoutError && (
            <p
              role="alert"
              className="px-3 py-1 text-xs text-error"
            >
              {locale === "ar"
                ? "تعذر تسجيل الخروج. يرجى المحاولة مرة أخرى."
                : "Unable to log out. Please try again."}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between px-3 text-[11px] text-on-surface-variant">
            <span>{translations.environment}</span>

            <span className="rounded bg-surface-container px-2 py-0.5 text-primary">
              {environmentLabel}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
