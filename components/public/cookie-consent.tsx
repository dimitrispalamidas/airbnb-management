"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "as-consent-v1";
const EVENT_NAME = "as:consent-change";

export type ConsentValue = "all" | "necessary";

function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(STORAGE_KEY);
  if (value === "all" || value === "necessary") return value;
  return null;
}

function emitChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

function storeConsent(value: ConsentValue) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, value);
  emitChange();
}

function clearConsent() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  emitChange();
}

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onChange();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}

const getServerSnapshot = (): ConsentValue | null => null;

export function useConsent(): ConsentValue | null {
  return React.useSyncExternalStore(subscribe, readConsent, getServerSnapshot);
}

export function CookieConsent() {
  const t = useTranslations("consent");
  const locale = useLocale();
  const consent = useConsent();

  if (consent !== null) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("title")}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 shadow-lg sm:inset-x-auto sm:right-6 sm:left-auto sm:max-w-md md:p-6"
    >
      <h2 className="font-serif text-lg tracking-tight">{t("title")}</h2>
      <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
        {t("body")}{" "}
        <Link
          href="/legal/cookies"
          className="underline underline-offset-4 hover:text-[var(--color-foreground)]"
        >
          {t("manage")}
        </Link>
        .
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={() => storeConsent("all")}>
          {t("accept")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => storeConsent("necessary")}
        >
          {t("reject")}
        </Button>
      </div>
      <span className="sr-only" aria-hidden>
        {locale}
      </span>
    </div>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations("consent");
  return (
    <button
      type="button"
      onClick={clearConsent}
      className={
        className ??
        "text-xs text-[var(--color-muted-foreground)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline"
      }
    >
      {t("settings")}
    </button>
  );
}
