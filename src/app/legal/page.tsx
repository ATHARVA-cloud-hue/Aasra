import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";

/*
  The legal index: one place that links to the terms, the privacy
  policy, the disclaimer and the grievance officer.
*/
const LINKS = [
  { href: "/legal/terms", key: "terms" },
  { href: "/legal/privacy", key: "privacy" },
  { href: "/legal/disclaimer", key: "disclaimer" },
  { href: "/legal/grievance", key: "grievance" },
] as const;

export default async function LegalIndexPage() {
  const t = await getTranslations();

  return (
    <section className="py-12 sm:py-16">
      <Container width="narrow">
        <FadeIn>
          <h1 className="text-3xl sm:text-4xl">{t("legal.indexTitle")}</h1>
        </FadeIn>
        <FadeIn delay={150}>
          <p className="mt-5 text-lg text-ink-soft">{t("legal.indexLead")}</p>
        </FadeIn>
        <FadeIn delay={300}>
          <ul className="mt-8 space-y-4">
            {LINKS.map(({ href, key }) => (
              <li key={href}>
                <Link href={href}>
                  <Card className="transition-colors duration-300 hover:border-sage-400">
                    <span className="text-xl text-sage-800">{t(`legal.links.${key}`)}</span>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </FadeIn>
      </Container>
    </section>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("legal.indexTitle") };
}
