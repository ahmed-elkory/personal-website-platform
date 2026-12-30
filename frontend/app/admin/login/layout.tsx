import { cookies } from "next/headers";
import type { AdminLocale } from "@/lib/i18n/admin";
import LoginLocaleProvider from "./LoginLocaleProvider";

type LoginLayoutProps = {
  children: React.ReactNode;
};

export default async function LoginLayout({
  children,
}: LoginLayoutProps) {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get("admin-locale")?.value;

  const initialLocale: AdminLocale =
    savedLocale === "ar" ? "ar" : "en";

  return (
    <LoginLocaleProvider initialLocale={initialLocale}>
      {children}
    </LoginLocaleProvider>
  );
}