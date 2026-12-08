import { createFileRoute } from "@tanstack/react-router";
import { ExperiencePage } from "@/components/pages/experience";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/experience")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/experience", search),
  head: () => seoHead("/experience", "en"),
  component: ExperiencePage,
});
