"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

/*
  Cookie consent, privacy-first.

  Non-essential cookies (analytics) stay off until the person accepts.
  The choice is kept in localStorage, so the banner shows once and the
  rest of the app can read "aasra-consent" before loading anything
  non-essential. Declining is a first-class button, not hidden.

  No countdown, no dark pattern: a calm strip at the bottom.
*/
const KEY = "aasra-consent";

export function ConsentBanner() {
  const t = useTranslations("consent");
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      // Private mode or storage blocked: do not nag, just stay hidden.
    }
  }, []);

  function choose(value: "all" | "essential") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Ignore: the UI should still close.
    }
    setShow(false);
  }

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label={t("title")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/95 backdrop-blur"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="text-sm text-ink-soft">
          <p className="font-medium text-ink">{t("title")}</p>
          <p className="mt-1">
            {t("body")}{" "}
            <Link
              href="/legal/privacy"
              className="font-medium text-sage-700 underline-offset-4 hover:underline"
            >
              {t("learnMore")}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="min-h-12 rounded-2xl border border-sage-200 bg-paper px-5 py-2.5 text-base font-medium text-sage-800 transition-colors duration-300 hover:border-sage-400 hover:bg-sage-50"
          >
            {t("declineNonEssential")}
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="min-h-12 rounded-2xl bg-sage-600 px-5 py-2.5 text-base font-medium text-white shadow-sm transition-colors duration-300 hover:bg-sage-700"
          >
            {t("acceptAll")}
          </button>
        </div>
      </div>
    </div>
  );
}
