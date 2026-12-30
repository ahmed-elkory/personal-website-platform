"use client";

import { useEffect } from "react";

export default function HeroAnimationController() {
  useEffect(() => {
    const replayHeroAnimation = () => {
      const hero = document.getElementById("home");

      if (!hero) return;

      const elements = hero.querySelectorAll<HTMLElement>(
        "[data-hero-animation]"
      );

      elements.forEach((element) => {
        element.classList.remove(
          "animate-hero-fade-up",
          "animate-hero-portrait"
        );
      });

      void hero.offsetWidth;

      requestAnimationFrame(() => {
        elements.forEach((element) => {
          if (element.dataset.heroAnimation === "portrait") {
            element.classList.add("animate-hero-portrait");
          } else {
            element.classList.add("animate-hero-fade-up");
          }
        });
      });
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const homeLink = target.closest<HTMLAnchorElement>(
        'a[href="#home"]'
      );

      if (!homeLink) return;

      requestAnimationFrame(replayHeroAnimation);
    };

    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, []);

  return null;
}