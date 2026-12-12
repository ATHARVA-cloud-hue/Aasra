import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";
import { ContentArticle } from "@/components/legal/ContentArticle";

/*
  FOR INSTITUTIONS (B2B).

  A separate, procurement-grade page: the claims workflow, verified-heir
  value, compliance posture and service levels. Deliberately plainer and
  more rigorous than the family pages. Ends with a pilot CTA and a slot
  for a future case study.
*/
export default async function InstitutionsPage() {
  const t = await getTranslations("institutions");

  return (
    <>
      <ContentArticle namespace="institutions" />

      <section className="pb-16">
        <Container width="narrow" className="space-y-6">
          <FadeIn>
            <Card className="bg-sage-50">
              <h2 className="text-xl text-ink">{t("ctaTitle")}</h2>
              <p className="mt-2 text-ink-soft">{t("ctaBody")}</p>
              <Button href="mailto:institutions@aasra.in" className="mt-6 w-full sm:w-auto">
                {t("cta")}
              </Button>
            </Card>
          </FadeIn>

          <FadeIn delay={120}>
            <Card>
              <h2 className="text-xl text-ink">{t("caseStudyTitle")}</h2>
              <p className="mt-2 text-ink-soft">{t("caseStudyBody")}</p>
            </Card>
          </FadeIn>
        </Container>
      </section>
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("institutions");
  return { title: t("title") };
}
