"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import Link from "next/link";
import MobileNavigation from "./MobileNavigation";
import { ar } from "@/lib/i18n/ar";
import { en } from "@/lib/i18n/en";
import { useRouter } from "next/navigation";
import type { PublicProfile } from "@/lib/api/types";

type HeaderProps = {
  locale: "en" | "ar";
  profile: PublicProfile | null;
};



function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
    >
      {name}
    </span>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="flex h-9 w-9 items-center justify-center rounded-DEFAULT text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
    >
      <Icon
        name={theme === "dark" ? "dark_mode" : "light_mode"}
        className="text-[20px]"
      />
    </button>
  );
}

function LanguageButton({
  locale,
  onClick,
  label,
}: {
  locale: "en" | "ar";
  onClick: () => void;
  label: string;
}) {
  const targetLocale = locale === "en" ? "AR" : "EN";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="font-label-tech text-[11px] font-semibold tracking-wide text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {targetLocale}
    </button>
  );
}

export default function Header({ locale, profile }: HeaderProps) {

  const router = useRouter();
  const translations = locale === "ar" ? ar : en;

  const handleLanguageSwitch = () => {
    const targetLocale = locale === "en" ? "ar" : "en";
    const hash = window.location.hash;


    router.push(`/${targetLocale}${hash}`);
  };

  const displayName =
    locale === "ar"
      ? profile?.fullNameAr?.trim() ||
      profile?.fullNameEn?.trim() ||
      "معرض الأعمال"
      : profile?.fullNameEn?.trim() ||
      profile?.fullNameAr?.trim() ||
      "MY PORTFOLIO";

  const navigation = useMemo(
    () => [
      { label: translations.navigation.home, href: "#home" },
      { label: translations.navigation.about, href: "#about" },
      { label: translations.navigation.experience, href: "#experience" },
      { label: translations.navigation.projects, href: "#projects" },
      { label: translations.navigation.contact, href: "#contact" },
    ],
    [translations],
  );


  const [activeHref, setActiveHref] = useState("#home");
  useEffect(() => {
    const sections = navigation
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          );

        if (visibleSections.length > 0) {
          const id = visibleSections[0].target.id;
          const href = `#${id}`;

          // Update active navigation item
          setActiveHref(href);

          // Update URL without adding a browser history entry
          if (window.location.hash !== href) {
            window.history.replaceState(null, "", href);
          }
        }
      },
      {
        rootMargin: "-80px 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [navigation]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-outline-variant/50 bg-surface-container-lowest/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-container-max items-center justify-between px-margin-mobile lg:px-margin-desktop">
        {/* Brand */}
        <Link
          href="#home"
          aria-label={translations.accessibility.homeLink}
          onClick={() => setActiveHref("#home")}
          className="flex items-center gap-space-xs"
        >
          <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface uppercase">
            {displayName}
          </span>

          <span className="rounded-DEFAULT bg-secondary-container px-space-xs py-space-2xs font-label-tech text-label-tech text-primary">
            ARCH//SYS
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center md:flex">
          <nav
            aria-label={translations.accessibility.primaryNavigation}
            className="flex h-16 items-center gap-space-lg"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={activeHref === item.href ? "page" : undefined}
                onClick={() => setActiveHref(item.href)}
                className={`group relative flex h-full items-center font-body-sm text-body-sm transition-colors ${activeHref === item.href
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-primary"
                  }`}
              >
                <span>{item.label}</span>

                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary transition-transform duration-200 ${activeHref === item.href
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                    }`}
                />
              </Link>
            ))}
          </nav>

          <div className="ms-space-lg flex items-center gap-space-md border-l border-outline-variant/40 pl-space-sm">
            <LanguageButton
              locale={locale}
              onClick={handleLanguageSwitch}
              label={translations.accessibility.switchLanguage}
            />

            <ThemeButton />
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="flex items-center gap-space-sm md:hidden">
          <LanguageButton
            locale={locale}
            onClick={handleLanguageSwitch}
            label={translations.accessibility.switchLanguage}
          />

          <ThemeButton />

          <MobileNavigation
            items={navigation}
            accessibility={translations.accessibility}
          />
        </div>
      </div>
    </header>
  );
}