"use client";

import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import type { AdminLocale } from "@/lib/i18n/admin";
import {
  AdminLocaleProvider,
  useAdminLocale,
} from "@/lib/i18n/AdminLocaleContext";
import { useState } from "react";

import AdminUnreadMessageReminder from "./AdminUnreadMessageReminder";

type AdminShellProps = {
  children: React.ReactNode;
  initialLocale: AdminLocale;
};

function AdminShellContent({ children }: { children: React.ReactNode }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
    useState(false);

  const { locale, translations, setLocale } = useAdminLocale();

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-background text-on-background"
    >
      <AdminHeader
        locale={locale}
        translations={translations}
        onLocaleChange={setLocale}
        onMenuClick={() => setIsMobileSidebarOpen(true)}
      />

      <div className="flex">
        <AdminSidebar
          locale={locale}
          translations={translations}
          isMobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />

        <main
          className={`ml-0 flex-1 bg-background pt-16 ${
            locale === "ar" ? "lg:mr-64" : "lg:ml-64"
          }`}
        >
          {children}
        </main>
            </div>

      <AdminUnreadMessageReminder
        locale={locale}
        translations={translations.unreadReminder}
      />
    </div>
  );
}



export default function AdminShell({
  children,
  initialLocale,
}: AdminShellProps) {
  return (
    <AdminLocaleProvider initialLocale={initialLocale}>
      <AdminShellContent>{children}</AdminShellContent>
    </AdminLocaleProvider>
  );
}