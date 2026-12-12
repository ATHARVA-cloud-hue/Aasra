import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContentArticle } from "@/components/legal/ContentArticle";

export default function Page() {
  return <ContentArticle namespace="legal.disclaimer" />;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.disclaimer");
  return { title: t("title") };
}
