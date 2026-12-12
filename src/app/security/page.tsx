import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { ContentArticle } from "@/components/legal/ContentArticle";
import { StandingDisclaimer } from "@/components/legal/StandingDisclaimer";

/*
  SECURITY & PRIVACY.

  Concrete, not vague: client-side encryption and the vault, access
  controls, DPDP, how heirs are verified, advocate independence, and a
  plain "what we never do". Linked from the trust strip on the home
  page and from the footer.
*/
export default function SecurityPage() {
  return (
    <>
      <ContentArticle namespace="security" />
      <Container width="narrow" className="pb-16">
        <StandingDisclaimer />
      </Container>
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("security");
  return { title: t("title") };
}
