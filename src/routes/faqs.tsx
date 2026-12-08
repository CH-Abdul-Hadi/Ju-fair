import { createFileRoute } from "@tanstack/react-router";
import { FaqsPage } from "@/components/pages/faqs";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/faqs")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/faqs", search),
  head: () => seoHead("/faqs", "en"),
  component: FaqsPage,
});
