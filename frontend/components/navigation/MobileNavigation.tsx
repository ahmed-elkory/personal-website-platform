"use client";


import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type AccessibilityLabels = {
  mobileNavigation: string;
  openNavigation: string;
  closeNavigation: string;
};

type NavigationItem = {
  label: string;
  href: string;
};

type MobileNavigationProps = {
  items: NavigationItem[];
  accessibility: AccessibilityLabels;
};

function MenuIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="material-symbols-outlined text-[22px]"
    >
      {isOpen ? "close" : "menu"}
    </span>
  );
}

export default function MobileNavigation({
  items,
  accessibility,
}: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

      useEffect(() => {
    const sections = items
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

          // Update active mobile navigation item
          setActiveHref(href);

          // Update URL automatically while scrolling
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
  }, [items]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
aria-label={
  isOpen
    ? accessibility.closeNavigation
    : accessibility.openNavigation
}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 w-10 items-center justify-center text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <MenuIcon isOpen={isOpen} />
      </button>

      <nav
  id="mobile-navigation"
  aria-label={accessibility.mobileNavigation}
  className={`fixed inset-x-0 top-16 z-50 border-y border-outline-variant/40 bg-surface-container-low/95 backdrop-blur-md transition-all duration-200 ${
    isOpen
      ? "visible translate-y-0 opacity-100"
      : "invisible -translate-y-1 opacity-0"
  }`}
>
        <div className="mx-auto flex min-h-12 max-w-container-max flex-wrap items-center justify-center gap-x-5 gap-y-1 px-margin-mobile py-2">
          {items.map((item) => (
            <Link
  key={item.href}
  href={item.href}
  onClick={() => {
  setActiveHref(item.href);
  setIsOpen(false);
}}
  className="group relative flex h-8 items-center font-label-tech text-[11px] uppercase tracking-wide text-on-surface-variant transition-colors hover:text-primary"
>
  {item.label}

  {activeHref === item.href && (
    <span
      aria-hidden="true"
      className="absolute bottom-0 left-0 right-0 h-px bg-primary"
    />
  )}
</Link>
          ))}
        </div>
      </nav>
    </div>
  );
}