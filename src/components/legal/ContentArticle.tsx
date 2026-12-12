import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";

/*
  A plain, readable article rendered from a message namespace.

  The namespace must provide `title`, `lead` and a `sections` array of
  { h, body: string[] }. It may also provide `updated`. Used by the
  legal pages, the security page and the institutions page so long-form
  content stays in the dictionaries, one shape, one renderer.
*/
type Section = { h: string; body: string[] };

export async function ContentArticle({ namespace }: { namespace: string }) {
  const t = await getTranslations(namespace);
  const sections = (t.raw("sections") as Section[]) ?? [];

  return (
    <section className="py-12 sm:py-16">
      <Container width="narrow">
        <FadeIn>
          <h1 className="text-3xl sm:text-4xl">{t("title")}</h1>
        </FadeIn>

        {t.has("updated") ? (
          <FadeIn delay={100}>
            <p className="mt-3 text-sm text-ink-muted">{t("updated")}</p>
          </FadeIn>
        ) : null}

        <FadeIn delay={150}>
          <p className="mt-5 text-lg text-ink-soft">{t("lead")}</p>
        </FadeIn>

        <div className="mt-10 space-y-10">
          {sections.map((section, i) => (
            <FadeIn key={section.h} delay={200 + i * 60}>
              <div>
                <h2 className="text-xl text-ink">{section.h}</h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="text-ink-soft">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
