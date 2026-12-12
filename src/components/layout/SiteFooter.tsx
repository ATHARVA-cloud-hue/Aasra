import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";

/*
  Footer on every page. Four columns of links (families, institutions,
  trust, legal), then the standing "not a law firm" line, the fee line,
  and the copyright. On a phone this is also where the family-help links
  live, since the header has no room for them.
*/
export async function SiteFooter() {
  const t = await getTranslations();

  const columns: { heading: string; links: { href: string; label: string }[] }[] = [
    {
      heading: t("nav.forFamilies"),
      links: [
        { href: "/recovery", label: t("nav.recovery") },
        { href: "/hidden-assets", label: t("nav.findLostMoney") },
        { href: "/lawyers", label: t("nav.talkToLawyer") },
        { href: "/pricing", label: t("nav.pricing") },
        { href: "/plan-ahead", label: t("footer.planAhead") },
      ],
    },
    {
      heading: t("nav.forInstitutions"),
      links: [{ href: "/institutions", label: t("nav.forInstitutions") }],
    },
    {
      heading: t("nav.security"),
      links: [{ href: "/security", label: t("nav.security") }],
    },
    {
      heading: t("legal.indexTitle"),
      links: [
        { href: "/legal/terms", label: t("legal.links.terms") },
        { href: "/legal/privacy", label: t("legal.links.privacy") },
        { href: "/legal/disclaimer", label: t("legal.links.disclaimer") },
        { href: "/legal/grievance", label: t("legal.links.grievance") },
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-line py-12 text-sm text-ink-muted">
      <Container className="space-y-8">
        <nav aria-label={t("footer.label")}>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.heading}>
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  {column.heading}
                </h2>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink href={link.href}>{link.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="space-y-3 border-t border-line pt-6">
          <p className="max-w-3xl">{t("app.legalLine")}</p>
          <p className="max-w-3xl">{t("app.feeSharingLine")}</p>
          <p>{t("footer.copyright", { name: t("app.name") })}</p>
        </div>
      </Container>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="transition-colors duration-300 hover:text-sage-800">
      {children}
    </Link>
  );
}
