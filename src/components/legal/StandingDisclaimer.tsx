import { getTranslations } from "next-intl/server";
import Link from "next/link";

/*
  The standing disclaimer, for family-facing pages where someone is
  about to act or pay: not a law firm, advocates independent and paid
  directly, we never hold your money, no guarantee of recovery.

  Kept small and quiet so it reassures rather than alarms, with a link
  to the fuller disclaimer.
*/
export async function StandingDisclaimer({ className = "" }: { className?: string }) {
  const t = await getTranslations();

  return (
    <aside
      className={`rounded-2xl border border-line bg-sage-50 px-5 py-4 text-sm text-ink-soft ${className}`}
    >
      <p>{t("app.standingDisclaimer")}</p>
      <Link
        href="/legal/disclaimer"
        className="mt-2 inline-block font-medium text-sage-700 underline-offset-4 hover:underline"
      >
        {t("legal.links.disclaimer")}
      </Link>
    </aside>
  );
}
