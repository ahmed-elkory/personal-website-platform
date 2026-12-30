"use client";

import { useEffect } from "react";

export default function FooterAnimationController() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(
      "[data-footer-section]"
    );

    if (!section) return;

    const brand = section.querySelector<HTMLElement>(
      "[data-footer-brand]"
    );

    const navigation = section.querySelector<HTMLElement>(
      "[data-footer-navigation]"
    );

    const bottom = section.querySelector<HTMLElement>(
      "[data-footer-bottom]"
    );

    let isVisible = false;
    let initialized = false;

    const resetAnimation = () => {
      brand?.classList.remove("footer-brand-visible");
      brand?.classList.add("footer-brand-hidden");

      navigation?.classList.remove("footer-navigation-visible");
      navigation?.classList.add("footer-navigation-hidden");

      bottom?.classList.remove("footer-bottom-visible");
      bottom?.classList.add("footer-bottom-hidden");
    };

    const replayAnimation = () => {
      resetAnimation();

      void section.offsetWidth;

      requestAnimationFrame(() => {
        brand?.classList.remove("footer-brand-hidden");
        brand?.classList.add("footer-brand-visible");

        navigation?.classList.remove("footer-navigation-hidden");
        navigation?.classList.add("footer-navigation-visible");

        bottom?.classList.remove("footer-bottom-hidden");
        bottom?.classList.add("footer-bottom-visible");
      });
    };

    const checkVisibility = () => {
      const rect = section.getBoundingClientRect();

      const currentlyVisible =
        rect.top < window.innerHeight * 0.9 &&
        rect.bottom > window.innerHeight * 0.1;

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