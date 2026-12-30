"use client";

import { useEffect } from "react";

export default function ProjectsAnimationController() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(
      "[data-projects-section]",
    );

    if (!section) return;

    const header = section.querySelector<HTMLElement>(
      "[data-projects-header]",
    );

    const getCards = () =>
      Array.from(
        section.querySelectorAll<HTMLElement>("[data-project-card]"),
      );

    let isVisible = false;
    let initialized = false;
    let animationFrameId: number | null = null;

    const resetAnimation = () => {
      header?.classList.remove("projects-header-visible");
      header?.classList.add("projects-header-hidden");

      getCards().forEach((card) => {
        card.classList.remove("projects-card-visible");
        card.classList.add("projects-card-hidden");

        const visual = card.querySelector<HTMLElement>(
          "[data-project-visual]",
        );

        const content = card.querySelector<HTMLElement>(
          "[data-project-content]",
        );

        visual?.classList.remove("projects-visual-visible");
        visual?.classList.add("projects-visual-hidden");

        content?.classList.remove("projects-content-visible");
        content?.classList.add("projects-content-hidden");
      });
    };

    const replayAnimation = () => {
      resetAnimation();

      void section.offsetWidth;

      animationFrameId = requestAnimationFrame(() => {
        animationFrameId = null;

        header?.classList.remove("projects-header-hidden");
        header?.classList.add("projects-header-visible");

        getCards().forEach((card) => {
          card.classList.remove("projects-card-hidden");
          card.classList.add("projects-card-visible");

          const visual = card.querySelector<HTMLElement>(
            "[data-project-visual]",
          );

          const content = card.querySelector<HTMLElement>(
            "[data-project-content]",
          );

          visual?.classList.remove("projects-visual-hidden");
          visual?.classList.add("projects-visual-visible");

          content?.classList.remove("projects-content-hidden");
          content?.classList.add("projects-content-visible");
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

        if (animationFrameId !== null) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }

        resetAnimation();
      }
    };

    resetAnimation();

    animationFrameId = requestAnimationFrame(checkVisibility);

    window.addEventListener("scroll", checkVisibility, {
      passive: true,
    });

    window.addEventListener("resize", checkVisibility);

    return () => {
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);

      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return null;
}