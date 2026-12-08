import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/pages/about";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/about")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/about", search),
  head: () => seoHead("/about", "en"),
  component: AboutPage,
});
