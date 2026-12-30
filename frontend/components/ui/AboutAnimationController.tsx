"use client";

import { useEffect } from "react";

export default function AboutAnimationController() {
  useEffect(() => {
    const intro = document.querySelector<HTMLElement>(
      "[data-about-intro-section]"
    );

    const engineering = document.querySelector<HTMLElement>(
      "[data-about-engineering-section]"
    );

    const learning = document.querySelector<HTMLElement>(
      "[data-about-learning-section]"
    );

    const cta = document.querySelector<HTMLElement>(
  "[data-about-cta-section]"
);

    const controllers: (() => void)[] = [];

    const createController = (
      trigger: HTMLElement,
      targets: HTMLElement[]
    ) => {
      let isVisible = false;
      let initialized = false;

      const reset = () => {
        targets.forEach((element) => {
          element.classList.remove("about-reveal-visible");
          element.classList.add("about-reveal-hidden");
        });
      };

      const replay = () => {
        reset();

        void trigger.offsetWidth;

        requestAnimationFrame(() => {
          targets.forEach((element) => {
            element.classList.remove("about-reveal-hidden");
            element.classList.add("about-reveal-visible");
          });
        });
      };

      const check = () => {
        const rect = trigger.getBoundingClientRect();

        const visible =
          rect.top < window.innerHeight * 0.85 &&
          rect.bottom > window.innerHeight * 0.15;

        if (!initialized) {
          initialized = true;
          isVisible = visible;

          if (visible) replay();
          else reset();

          return;
        }

        if (visible && !isVisible) {
          isVisible = true;
          replay();
        }

        if (!visible && isVisible) {
          isVisible = false;
          reset();
        }
      };

      reset();

      requestAnimationFrame(check);

      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);

      return () => {
        window.removeEventListener("scroll", check);
        window.removeEventListener("resize", check);
      };
    };

    // Introduction
    if (intro) {
      const targets = Array.from(
        intro.querySelectorAll<HTMLElement>("[data-about-animation]")
      );

      controllers.push(createController(intro, targets));
    }

    // Engineering Approach
    if (engineering) {
      controllers.push(createController(engineering, [engineering]));
    }

    // Learning Path
    if (learning) {
      const targets = Array.from(
        learning.querySelectorAll<HTMLElement>(
          "[data-about-learning-animation]"
        )
      );

      controllers.push(createController(learning, targets));
    }

    // CTA
if (cta) {
  controllers.push(createController(cta, [cta]));
}

    return () => {
      controllers.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}