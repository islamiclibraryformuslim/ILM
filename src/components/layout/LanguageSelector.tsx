"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  getClientLocale,
  getServerLocale,
  subscribeToLocale,
  type LocaleCode,
  LOCALES,
} from "@/lib/i18n/locales";

export function LanguageSelector({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const locale = useSyncExternalStore(subscribeToLocale, getClientLocale, getServerLocale);

  return (
    <label className="relative flex items-center">
      <span className="sr-only">Select language</span>
      <select
        value={locale}
        aria-label="Select language"
        onChange={(event) => {
          const nextLocale = event.target.value as LocaleCode;
          window.dispatchEvent(new CustomEvent<string>("langchange", { detail: nextLocale }));
          router.replace(`${window.location.pathname}?lang=${nextLocale}`);
        }}
        className={`interactive rounded-md border px-100 py-75 text-button-sm ${
          tone === "dark"
            ? "border-brand-gold/40 bg-brand-forest text-brand-surface hover:border-brand-gold"
            : "border-brand-line bg-brand-surface text-brand-forest hover:border-brand-primary"
        }`}
      >
        {LOCALES.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
