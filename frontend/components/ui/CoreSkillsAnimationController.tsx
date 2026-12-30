"use client";

import { useEffect } from "react";

export default function CoreSkillsAnimationController() {
  useEffect(() => {
    const section = document.getElementById("skills");

    if (!section) return;

    const elements = section.querySelectorAll<HTMLElement>(
      "[data-skills-animation]"
    );

    let isVisible = false;
    let initialized = false;

    const replayAnimation = () => {
      elements.forEach((element) => {
        element.classList.remove("skills-reveal-visible");
        element.classList.add("skills-reveal-hidden");
      });

      void section.offsetWidth;

      requestAnimationFrame(() => {
        elements.forEach((element) => {
          element.classList.remove("skills-reveal-hidden");
          element.classList.add("skills-reveal-visible");
        });
      });
    };

    const resetAnimation = () => {
      elements.forEach((element) => {
        element.classList.remove("skills-reveal-visible");
        element.classList.add("skills-reveal-hidden");
      });
    };

    const checkVisibility = () => {
      const rect = section.getBoundingClientRect();

      const currentlyVisible =
        rect.top < window.innerHeight && rect.bottom > 0;

      if (!initialized) {
        isVisible = currentlyVisible;

        if (currentlyVisible) {
          replayAnimation();
        } else {
          resetAnimation();
        }

        initialized = true;
        return;
      }

      if (currentlyVisible && !isVisible) {
        isVisible = true;
        replayAnimation();
      }

      if (!currentlyVisible && isVisible) {
        isVisible = false;
        resetAnimation();
      }
    };

    resetAnimation();

    requestAnimationFrame(() => {
      checkVisibility();
    });

    window.addEventListener("scroll", checkVisibility, {
      passive: true,
    });

    window.addEventListener("resize", checkVisibility);

    return () => {
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
    };
  }, []);

  return null;
}