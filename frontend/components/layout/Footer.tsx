import Link from "next/link";
import Container from "@/components/layout/Container";
import FooterAnimationController from "../ui/FooterAnimationController";
import { getTranslations } from "@/lib/i18n/getTranslations";

import type { PublicContact, PublicProfile } from "@/lib/api/types";



export default function Footer({
  locale,
  profile,
  contact,
}: {
  locale: "en" | "ar";
  profile: PublicProfile | null;
  contact: PublicContact;
}) {

  const translations = getTranslations(locale);
  const { navigation, footer } = translations;

  const displayName =
    locale === "ar"
      ? profile?.fullNameAr?.trim() ||
      profile?.fullNameEn?.trim() ||
      "معرض الأعمال"
      : profile?.fullNameEn?.trim() ||
      profile?.fullNameAr?.trim() ||
      "MY PORTFOLIO";

  const navigationItems = [
    { label: navigation.home, href: "#home" },
    { label: navigation.about, href: "#about" },
    { label: navigation.experience, href: "#experience" },
    { label: navigation.projects, href: "#projects" },
    { label: navigation.contact, href: "#contact" },
  ];

  return (
    <footer
      data-footer-section
      className="border-t border-border bg-surface-container"
    >
      <FooterAnimationController />
      <Container className="py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <div data-footer-brand className="footer-brand-hidden">
            <Link
              href="#home"
              className="font-heading text-base font-semibold tracking-tight text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {displayName}
            </Link>

            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              {footer.description}
            </p>
          </div>

          <nav
            data-footer-navigation
            aria-label={footer.navigationLabel}
            className="footer-navigation-hidden flex flex-wrap gap-x-6 gap-y-3 text-sm"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div
          data-footer-bottom
          className="footer-bottom-hidden mt-10 flex flex-col gap-4 border-t border-border pt-6 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} {displayName}
          </p>

          {(contact.githubUrl || contact.linkedinUrl || contact.xUrl) && (
            <nav
              aria-label={footer.profilesLabel}
              className="flex items-center gap-5"
            >
              {contact.githubUrl && (
                <a
                  href={contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  GitHub
                </a>
              )}

              {contact.linkedinUrl && (
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  LinkedIn
                </a>
              )}

              {contact.xUrl && (
                <a
                  href={contact.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  X
                </a>
              )}
            </nav>
          )}
        </div>
      </Container>
    </footer>
  );
}

