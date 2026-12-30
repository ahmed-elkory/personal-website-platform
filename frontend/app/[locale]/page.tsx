import { notFound } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/config";

import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Home from "@/components/sections/Home";
import Container from "@/components/layout/Container";
import { getPublicContact } from "@/lib/api/public-contact";

import { getPublicProfile } from "@/lib/api/public-profile";

import { getPublicExperiences } from "@/lib/api/experiences";
import { getPublicProjects } from "@/lib/api/public-projects";

type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const [experiences, projects, contact, profile] = await Promise.all([
    getPublicExperiences(),
    getPublicProjects(),
    getPublicContact(),
    getPublicProfile(),
  ]);

  return (
    <>
      <Home
        locale={locale as "en" | "ar"}
        profile={profile}
        contact={contact}
      />

      <Container>
        <About locale={locale as "en" | "ar"} profile={profile} />
        <Experience
          locale={locale as "en" | "ar"}
          experiences={experiences}
        />
      </Container>

      <Projects
        locale={locale as "en" | "ar"}
        projects={projects}
      />

      <Container>
        <Contact
          locale={locale as "en" | "ar"}
          contactInfo={contact}
        />
      </Container>
    </>
  );
}