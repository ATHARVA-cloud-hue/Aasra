import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";
import { DocumentVault } from "@/components/vault/DocumentVault";

/*
  THE DOCUMENT VAULT PAGE.

  A standalone page, like the recovery estimate and the lawyer list,
  rather than a step in the claim journey: a family may come here at any
  time to keep or fetch a document, not only while working through a case.

  The page itself is a calm server-rendered shell. All the work, the
  encryption, the unlocking, the files, happens in the DocumentVault
  client component, in the browser, where the passphrase never leaves.
*/

export default async function VaultPage() {
  const t = await getTranslations("vault");

  return (
    <section className="py-12 sm:py-16">
      <Container width="narrow">
        <FadeIn>
          <p className="text-sm font-medium uppercase tracking-wide text-sage-800">{t("eyebrow")}</p>
          <h1 className="mt-2 text-3xl sm:text-4xl">{t("title")}</h1>
        </FadeIn>

        <FadeIn delay={150}>
          <p className="mt-5 text-lg text-ink-soft">{t("intro")}</p>
        </FadeIn>

        <FadeIn delay={300} className="mt-8">
          <Card>
            <DocumentVault />
          </Card>
        </FadeIn>

        <FadeIn delay={450}>
          <p className="mt-8 text-sm text-ink-muted">{t("footnote")}</p>
        </FadeIn>
      </Container>
    </section>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("vault");
  return { title: t("title") };
}
