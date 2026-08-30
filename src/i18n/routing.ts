import { defineRouting } from 'next-intl/routing';

/**
 * Arabic is the only shipped locale. Adding one means: a new entry here, a
 * matching `messages/<locale>.json`, and a `LOCALE_DIRECTIONS` entry below.
 */
export const routing = defineRouting({
  locales: ['ar'],
  defaultLocale: 'ar',
});

export type Locale = (typeof routing.locales)[number];

/** Writing direction per locale, used for `<html dir>`. */
export const LOCALE_DIRECTIONS: Record<Locale, 'rtl' | 'ltr'> = {
  ar: 'rtl',
};

export function isLocale(value: string): value is Locale {
  return routing.locales.includes(value as Locale);
}
