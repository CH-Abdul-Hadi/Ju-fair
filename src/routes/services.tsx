import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/pages/services";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/services")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/services", search),
  head: () => seoHead("/services", "en"),
  component: ServicesPage,
});
