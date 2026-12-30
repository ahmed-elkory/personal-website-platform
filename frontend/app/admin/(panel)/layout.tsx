import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import type { AdminLocale } from "@/lib/i18n/admin";

type AdminLayoutProps = {
  children: React.ReactNode;
};

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  const cookieStore = await cookies();

  // Preserve the existing locale behavior.
  const savedLocale = cookieStore.get("admin-locale")?.value;
  const initialLocale: AdminLocale =
    savedLocale === "ar" ? "ar" : "en";

  // Forward the browser's session cookie to Spring Boot.
  const sessionCookie = cookieStore.get("JSESSIONID");

  const backendUrl = process.env.BACKEND_API_URL;

  if (!backendUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  // Verify the session with the backend.
  const response = await fetch(`${backendUrl}/api/auth/me`, {
    method: "GET",
    headers: sessionCookie
  ? {
      Cookie: `JSESSIONID=${sessionCookie.value}`,
    }
  : {},
    cache: "no-store",
  });

  // Unauthenticated users must sign in.
  if (response.status === 401) {
    redirect("/admin/login");
  }

  // Fail closed if authentication cannot be verified.
  if (!response.ok) {
    throw new Error(
      `Admin authentication verification failed: ${response.status}`,
    );
  }

  return (
    <AdminShell initialLocale={initialLocale}>
      {children}
    </AdminShell>
  );
}