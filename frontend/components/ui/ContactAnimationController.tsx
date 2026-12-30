"use client";

import { useEffect } from "react";

export default function ContactAnimationController() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(
      "[data-contact-section]"
    );

    if (!section) return;

    const context = section.querySelector<HTMLElement>(
      "[data-contact-context]"
    );

    const socials = section.querySelector<HTMLElement>(
      "[data-contact-socials]"
    );

    const form = section.querySelector<HTMLElement>(
      "[data-contact-form]"
    );

    let isVisible = false;
    let initialized = false;

    const resetAnimation = () => {
      context?.classList.remove("contact-context-visible");
      context?.classList.add("contact-context-hidden");

      socials?.classList.remove("contact-socials-visible");
      socials?.classList.add("contact-socials-hidden");

      form?.classList.remove("contact-form-visible");
      form?.classList.add("contact-form-hidden");
    };

    const replayAnimation = () => {
      resetAnimation();

      void section.offsetWidth;

      requestAnimationFrame(() => {
        context?.classList.remove("contact-context-hidden");
        context?.classList.add("contact-context-visible");

        form?.classList.remove("contact-form-hidden");
        form?.classList.add("contact-form-visible");

        socials?.classList.remove("contact-socials-hidden");
        socials?.classList.add("contact-socials-visible");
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