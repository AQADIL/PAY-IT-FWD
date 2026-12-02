import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type Locale = "en" | "kk" | "ru";
const storageKey = "pay-it-fwd-locale";
const validLocale = (value: string | null): value is Locale =>
  value === "en" || value === "kk" || value === "ru";
function readLocale(): Locale {
  try {
    const value = localStorage.getItem(storageKey);
    return validLocale(value) ? value : "en";
  } catch {
    return "en";
  }
}
let activeLocale: Locale = readLocale();
export const getLocale = () => activeLocale;
export const localeTag = () =>
  ({ en: "en-GB", kk: "kk-KZ", ru: "ru-RU" })[activeLocale];
const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (value: Locale) => void;
} | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(activeLocale);
  const value = useMemo(
    () => ({
      locale,
      setLocale: (next: Locale) => {
        activeLocale = next;
        updateLocale(next);
        try {
          localStorage.setItem(storageKey, next);
        } catch {
          /* Storage is optional in private browsing. */
        }
      },
    }),
    [locale],
  );
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("LocaleProvider is required");
  return context;
}
export const tr = <T,>(copy: Record<Locale, T>, locale: Locale): T =>
  copy[locale];
