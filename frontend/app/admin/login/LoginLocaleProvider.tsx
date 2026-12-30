"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { AdminLocale } from "@/lib/i18n/admin";

const LoginLocaleContext = createContext<{
  locale: AdminLocale;
  setLocale: (locale: AdminLocale) => void;
} | null>(null);

export function useLoginLocale() {
  const context = useContext(LoginLocaleContext);

  if (!context) {
    throw new Error(
      "useLoginLocale must be used inside LoginLocaleProvider",
    );
  }

  return context;
}

export default function LoginLocaleProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale: AdminLocale;
}) {
  const [locale, setLocaleState] = useState(initialLocale);

  function setLocale(nextLocale: AdminLocale) {
    document.cookie = `admin-locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    localStorage.setItem("admin-locale", nextLocale);
    setLocaleState(nextLocale);
  }

  return (
    <LoginLocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LoginLocaleContext.Provider>
  );
}