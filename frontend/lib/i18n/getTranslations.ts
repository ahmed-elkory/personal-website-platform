import { ar } from "./ar";
import { en } from "./en";
import type { Locale } from "./config";

export function getTranslations(locale: Locale) {
  return locale === "ar" ? ar : en;
}