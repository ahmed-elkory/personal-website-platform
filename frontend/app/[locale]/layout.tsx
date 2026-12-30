import { notFound } from "next/navigation";
import Header from "@/components/navigation/Header";
import Footer from "@/components/layout/Footer";
import { locales, type Locale } from "@/lib/i18n/config";
import { getPublicProfile } from "@/lib/api/public-profile";
import { getPublicContact } from "@/lib/api/public-contact";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const direction = locale === "ar" ? "rtl" : "ltr";

  const [profile, contact] = await Promise.all([
    getPublicProfile(),
    getPublicContact(),
  ]);

  return (
    <div
      lang={locale}
      dir={direction}
      className="min-h-screen"
    >
      <Header locale={locale as "en" | "ar"} profile={profile} />

      <main className="flex-1 pt-16">
        {children}
      </main>

      <Footer
        locale={locale as "en" | "ar"}
        profile={profile}
        contact={contact}
      />
    </div>
  );
}