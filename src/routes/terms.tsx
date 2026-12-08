import { createFileRoute } from "@tanstack/react-router";
import { TermsPage } from "@/components/pages/terms";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/terms")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/terms", search),
  head: () => seoHead("/terms", "en"),
  component: TermsPage,
});
