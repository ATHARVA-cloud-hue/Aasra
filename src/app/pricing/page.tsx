import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";
import { StandingDisclaimer } from "@/components/legal/StandingDisclaimer";

/*
  PRICING, HONESTLY.

  Three tiers shown plainly, a fixed fee and never a percentage, the Kit
  framed as do-it-yourself tools, pass-through costs stated separately,
  and a contact path for institutions rather than public B2B numbers.
*/
type Tier = { name: string; price: string; tag: string; body: string; cta: string };

// The last tier (Full / NRI) routes to a human; the rest to the free estimate.
const TIER_HREFS = ["/recovery", "/recovery", "/lawyers"];

export default async function PricingPage() {
  const t = await getTranslations("pricing");
  const tiers = (t.raw("tiers") as Tier[]) ?? [];

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <FadeIn className="text-center">
          <h1 className="text-3xl sm:text-4xl">{t("title")}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-soft">{t("lead")}</p>
        </FadeIn>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {tiers.map((tier, i) => (
            <FadeIn key={tier.name} delay={150 + i * 100}>
              <Card className={`flex h-full flex-col ${i === 1 ? "border-sage-400" : ""}`}>
                <p className="text-sm font-medium uppercase tracking-wide text-clay-700">
                  {tier.tag}
                </p>
                <h2 className="mt-2 text-2xl text-ink">{tier.name}</h2>
                <p className="mt-2 font-serif text-3xl text-sage-800">{tier.price}</p>
                <p className="mt-4 flex-1 text-ink-soft">{tier.body}</p>
                <Button
                  href={TIER_HREFS[i] ?? "/recovery"}
                  variant={i === 1 ? "primary" : "secondary"}
                  className="mt-6 w-full"
                >
                  {tier.cta}
                </Button>
              </Card>
            </FadeIn>
          ))}
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
          <FadeIn>
            <Card className="h-full bg-sage-50">
              <h2 className="text-xl text-ink">{t("fixedFeeTitle")}</h2>
              <p className="mt-2 text-ink-soft">{t("fixedFeeBody")}</p>
            </Card>
          </FadeIn>
          <FadeIn delay={100}>
            <Card className="h-full">
              <h2 className="text-xl text-ink">{t("passthroughTitle")}</h2>
              <p className="mt-2 text-ink-soft">{t("passthroughBody")}</p>
            </Card>
          </FadeIn>
        </div>

        <FadeIn delay={150} className="mx-auto mt-5 max-w-4xl">
          <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl text-ink">{t("b2bTitle")}</h2>
              <p className="mt-2 text-ink-soft">{t("b2bBody")}</p>
            </div>
            <Button href="/institutions" variant="secondary" className="w-full shrink-0 sm:w-auto">
              {t("b2bCta")}
            </Button>
          </Card>
        </FadeIn>

        <div className="mx-auto mt-10 max-w-4xl">
          <StandingDisclaimer />
        </div>
      </Container>
    </section>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pricing");
  return { title: t("title") };
}
