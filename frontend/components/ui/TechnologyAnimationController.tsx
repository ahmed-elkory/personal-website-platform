"use client";

import { useEffect } from "react";

export default function TechnologyAnimationController() {
  useEffect(() => {
    const section = document.getElementById("technology");

    if (!section) return;

    const elements = section.querySelectorAll<HTMLElement>(
      "[data-tech-animation]"
    );

    let isVisible = false;
    let initialized = false;

    const replayAnimation = () => {
      elements.forEach((element) => {
        element.classList.remove("tech-reveal-visible");
        element.classList.add("tech-reveal-hidden");
      });

      void section.offsetWidth;

      requestAnimationFrame(() => {
        elements.forEach((element) => {
          element.classList.remove("tech-reveal-hidden");
          element.classList.add("tech-reveal-visible");
        });
      });
    };

    const resetAnimation = () => {
      elements.forEach((element) => {
        element.classList.remove("tech-reveal-visible");
        element.classList.add("tech-reveal-hidden");
      });
    };

    const checkVisibility = () => {
      const rect = section.getBoundingClientRect();

      const currentlyVisible =
  rect.top < window.innerHeight * 0.65 && rect.bottom > 0;

      /*
       * INITIAL PAGE LOAD
       *
       * Do not treat the initial position as a scroll transition.
       */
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

      /*
       * ENTER
       *
       * false → true
       */
      if (currentlyVisible && !isVisible) {
        isVisible = true;
        replayAnimation();
      }

      /*
       * LEAVE
       *
       * true → false
       */
      if (!currentlyVisible && isVisible) {
        isVisible = false;
        resetAnimation();
      }
    };

    /*
     * Always start hidden.
     */
    resetAnimation();

    /*
     * Check initial position after layout.
     */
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
