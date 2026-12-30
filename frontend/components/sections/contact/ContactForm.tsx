"use client";

import { useRef, useState, type FormEvent } from "react";

import { apiRequest } from "@/lib/api/browser-api";
import type { MessageSubmissionResponse } from "@/lib/api/types";
import { getTranslations } from "@/lib/i18n/getTranslations";

type ContactFormTranslations = ReturnType<
  typeof getTranslations
>["contacts"]["form"];

interface ContactFormProps {
  locale: "en" | "ar";
  translations: ContactFormTranslations;
}

type SubmissionStatus = "idle" | "success" | "error";

export default function ContactForm({
  locale,
  translations,
}: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus>("idle");

  const isSubmittingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setStatus("idle");

    try {
      await apiRequest<MessageSubmissionResponse>("/public/messages", {
        method: "POST",
        body: payload,
      });

      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form
      data-contact-form-fields
      onSubmit={handleSubmit}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="flex flex-col gap-space-md"
    >
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="name"
          className="font-label-tech text-label-tech font-semibold uppercase text-secondary"
        >
          {translations.name.label}
        </label>

        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={100}
          autoComplete="name"
          placeholder={translations.name.placeholder}
          className="w-full rounded-lg bg-surface-container-low px-space-md py-space-sm text-on-surface outline-none transition-all duration-150 placeholder:text-outline-variant focus:bg-surface-container-lowest focus:shadow-[0_0_0_2px_#1d4ed8]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="font-label-tech text-label-tech font-semibold uppercase text-secondary"
        >
          {translations.email.label}
        </label>

        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={translations.email.placeholder}
          className="w-full rounded-lg bg-surface-container-low px-space-md py-space-sm text-on-surface outline-none transition-all duration-150 placeholder:text-outline-variant focus:bg-surface-container-lowest focus:shadow-[0_0_0_2px_#1d4ed8]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="subject"
          className="font-label-tech text-label-tech font-semibold uppercase text-secondary"
        >
          {translations.subject.label}
        </label>

        <input
          id="subject"
          name="subject"
          type="text"
          required
          maxLength={150}
          placeholder={translations.subject.placeholder}
          className="w-full rounded-lg bg-surface-container-low px-space-md py-space-sm text-on-surface outline-none transition-all duration-150 placeholder:text-outline-variant focus:bg-surface-container-lowest focus:shadow-[0_0_0_2px_#1d4ed8]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="message"
          className="font-label-tech text-label-tech font-semibold uppercase text-secondary"
        >
          {translations.message.label}
        </label>

        <textarea
          id="message"
          name="message"
          rows={4}
          required
          maxLength={5000}
          placeholder={translations.message.placeholder}
          className="w-full resize-none rounded-lg bg-surface-container-low px-space-md py-space-sm text-on-surface outline-none transition-all duration-150 placeholder:text-outline-variant focus:bg-surface-container-lowest focus:shadow-[0_0_0_2px_#1d4ed8]"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-space-xs flex w-full items-center justify-center gap-space-xs rounded-lg bg-primary-container py-space-sm font-body-md font-semibold text-on-primary shadow-sm transition-all duration-200 hover:bg-primary hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>
          {isSubmitting ? translations.submitting : translations.submit}
        </span>

        <span aria-hidden="true">
          {locale === "ar" ? "\u2190" : "\u2192"}
        </span>
      </button>

      {status === "success" && (
        <p role="status" className="font-body-sm text-primary">
          {translations.success}
        </p>
      )}

      {status === "error" && (
        <p role="alert" className="font-body-sm text-error">
          {translations.error}
        </p>
      )}
    </form>
  );
}