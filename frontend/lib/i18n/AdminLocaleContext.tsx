"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  adminTranslations,
  type AdminLocale,
  type AdminTranslations,
} from "./admin";

type AdminLocaleContextValue = {
  locale: AdminLocale;
  translations: AdminTranslations;
  setLocale: (locale: AdminLocale) => void;
};

const AdminLocaleContext =
  createContext<AdminLocaleContextValue | null>(null);

type AdminLocaleProviderProps = {
  children: ReactNode;
  initialLocale: AdminLocale;
};

export function AdminLocaleProvider({
  children,
  initialLocale,
}: AdminLocaleProviderProps) {
  const [locale, setLocaleState] =
    useState<AdminLocale>(initialLocale);

  const setLocale = useCallback((nextLocale: AdminLocale) => {
    document.cookie = `admin-locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    localStorage.setItem("admin-locale", nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const value = useMemo(
    () => ({
      locale,
      translations: adminTranslations[locale],
      setLocale,
    }),
    [locale, setLocale],
  );

  return (
    <AdminLocaleContext.Provider value={value}>
      {children}
    </AdminLocaleContext.Provider>
  );
}

export function useAdminLocale() {
  const context = useContext(AdminLocaleContext);

  if (!context) {
    throw new Error(
      "useAdminLocale must be used inside AdminLocaleProvider",
    );
  }

  return context;
}