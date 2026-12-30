"use client";

import { useEffect } from "react";

export default function ExperienceAnimationController() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(
      "[data-experience-section]"
    );

    if (!section) return;

    const header = section.querySelector<HTMLElement>(
      "[data-experience-header]"
    );

    const items = section.querySelectorAll<HTMLElement>(
      "[data-experience-item]"
    );

    const line = section.querySelector<HTMLElement>(
      "[data-experience-line]"
    );

    const dots = section.querySelectorAll<HTMLElement>(
      "[data-experience-dot]"
    );

    let isVisible = false;
    let initialized = false;

    const resetAnimation = () => {
      header?.classList.remove("experience-reveal-visible");
      header?.classList.add("experience-reveal-hidden");

      items.forEach((item) => {
        item.classList.remove("experience-item-visible");
        item.classList.add("experience-item-hidden");
      });

      line?.classList.remove("experience-line-visible");
      line?.classList.add("experience-line-hidden");

      dots.forEach((dot) => {
        dot.classList.remove("experience-dot-visible");
        dot.classList.add("experience-dot-hidden");
      });
    };

    const replayAnimation = () => {
      resetAnimation();

      void section.offsetWidth;

      requestAnimationFrame(() => {
        header?.classList.remove("experience-reveal-hidden");
        header?.classList.add("experience-reveal-visible");

        line?.classList.remove("experience-line-hidden");
        line?.classList.add("experience-line-visible");

        dots.forEach((dot, index) => {
          dot.style.setProperty(
            "--experience-dot-delay",
            `${180 + index * 110}ms`
          );

          dot.classList.remove("experience-dot-hidden");
          dot.classList.add("experience-dot-visible");
        });

        items.forEach((item, index) => {
          item.style.setProperty(
            "--experience-delay",
            `${180 + index * 110}ms`
          );

          item.classList.remove("experience-item-hidden");
          item.classList.add("experience-item-visible");
        });
      });
    };

    const checkVisibility = () => {
      const rect = section.getBoundingClientRect();

      const currentlyVisible =
        rect.top < window.innerHeight * 0.85 &&
        rect.bottom > window.innerHeight * 0.15;

      if (!initialized) {
        initialized = true;
        isVisible = currentlyVisible;

        if (currentlyVisible) {
          replayAnimation();
        } else {
          resetAnimation();
        }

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

    requestAnimationFrame(checkVisibility);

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