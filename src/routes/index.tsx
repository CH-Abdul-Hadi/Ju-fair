import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/pages/index";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/", search),
  head: () => seoHead("/", "en"),
  component: Home,
});
