import Container from "@/components/layout/Container";
import ContactAnimationController from "../ui/ContactAnimationController";
import { getTranslations } from "@/lib/i18n/getTranslations";

import type { PublicContact } from "@/lib/api/types";

import ContactForm from "./contact/ContactForm";

function LinkedInIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-current"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 110-4.14 2.07 2.07 0 010 4.14zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-current"
    >
      <path d="M12 .3a12 12 0 00-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.74.08-.74 1.2.08 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.48 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.45 11.45 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.6-2.81 5.63-5.48 5.93.43.37.81 1.1.81 2.22v3.3c0 .32.22.69.83.58A12 12 0 0012 .3z" />
    </svg>
  );
}


function XIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 fill-current"
    >
      <path d="M18.901 1.153h3.308l-7.227 8.26L23.5 22.5h-6.583l-5.155-6.742L5.86 22.5H2.55l7.73-8.835L2.5 1.153h6.75l4.66 6.155zm-1.16 19.16h1.833L8.33 3.23H6.363z" />
    </svg>
  );
}



function HeadlineWithAccent({
  headline,
  accent,
}: {
  headline: string;
  accent: string | null;
}) {
  const accentIndex = accent ? headline.indexOf(accent) : -1;

  if (!accent || accentIndex === -1) {
    return <>{headline}</>;
  }

  const prefix = headline.slice(0, accentIndex);
  const highlighted = headline.slice(
    accentIndex,
    accentIndex + accent.length,
  );
  const suffix = headline.slice(accentIndex + accent.length);

  return (
    <>
      {prefix}
      {prefix && <br />}
      <span className="text-primary-container">{highlighted}</span>
      {suffix}
    </>
  );
}


export default function Contact({
  locale,
  contactInfo,
}: {
  locale: "en" | "ar";
  contactInfo: PublicContact;
}) {

  const translations = getTranslations(locale);
  const contact = translations.contacts;

  const localizedFormHeadline =
    locale === "ar"
      ? contactInfo.formHeadlineAr
      : contactInfo.formHeadlineEn;

  const localizedFormDescription =
    locale === "ar"
      ? contactInfo.formDescriptionAr
      : contactInfo.formDescriptionEn;

  const localizedFormHeadlineAccent =
    locale === "ar"
      ? contactInfo.formHeadlineAccentAr
      : contactInfo.formHeadlineAccentEn;

  const hasCustomHeadline = Boolean(localizedFormHeadline?.trim());

  const formHeadline =
    localizedFormHeadline?.trim() ||
    `${contact.title.prefix} ${contact.title.accent}`;

  const formDescription =
    localizedFormDescription?.trim() || contact.description;

  const formHeadlineAccent = hasCustomHeadline
    ? localizedFormHeadlineAccent?.trim() || null
    : contact.title.accent;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      data-contact-section
      className="w-full py-space-4xl"
    >
      <ContactAnimationController />
      <Container>
        <div className="grid grid-cols-1 items-start gap-space-2xl lg:grid-cols-12 lg:gap-space-2xl">
          {/* Left: Contact context */}
          <div
            data-contact-context
            className="contact-context-hidden lg:col-span-5"
          >
            <p className="font-label-eyebrow text-label-eyebrow font-semibold uppercase text-primary">
              {contact.eyebrow}
            </p>

            <h2
              id="contact-heading"
              className="mt-space-2xs font-display-hero text-headline-lg font-bold tracking-tight text-on-surface lg:text-display-hero"
            >
              <HeadlineWithAccent
                headline={formHeadline}
                accent={formHeadlineAccent}
              />
            </h2>

            <p className="mt-space-md max-w-md font-body-lg text-body-lg leading-relaxed text-secondary">
              {formDescription}
            </p>

            {contactInfo.email?.trim() && (
              <div className="mt-space-lg">
                <span className="font-body-md text-body-md text-secondary">
                  {contact.emailPrompt}{" "}
                </span>

                <a
                  href={`mailto:${contactInfo.email}`}
                  className="font-body-md text-body-md font-semibold text-primary hover:underline"
                >
                  {contactInfo.email}
                </a>
              </div>
            )}

            <div
              data-contact-socials
              className="contact-socials-hidden mt-space-xl flex items-center gap-space-sm"
            >
              {contactInfo.linkedinUrl && (
                <a
                  href={contactInfo.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-on-surface shadow-sm transition-colors hover:bg-surface-container hover:text-primary"
                >
                  <LinkedInIcon />
                </a>
              )}

              {contactInfo.githubUrl && (
                <a
                  href={contactInfo.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-on-surface shadow-sm transition-colors hover:bg-surface-container hover:text-primary"
                >
                  <GitHubIcon />
                </a>
              )}


              {contactInfo.xUrl && (
                <a
                  href={contactInfo.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-low text-on-surface shadow-sm transition-colors hover:bg-surface-container hover:text-primary"
                >
                  <XIcon />
                </a>
              )}

            </div>
          </div>

          {/* Right: Contact form */}
          <div
            data-contact-form
            className="contact-form-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-sm lg:col-span-7"
          >
            <ContactForm
              locale={locale}
              translations={contact.form}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
