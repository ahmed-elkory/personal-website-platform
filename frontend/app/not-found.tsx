import ErrorState from "@/components/ui/ErrorState";
import { en } from "@/lib/i18n/en";

export default function NotFound() {
  const translations = en.errors;

  return (
    <ErrorState
      title={translations.notFoundTitle}
      description={translations.notFoundDescription}
      homeLabel={translations.home}
      locale="en"
      homeHref="/en"
      role="status"
    />
  );
}