import { createFileRoute } from "@tanstack/react-router";
import { UpcomingExhibitionsPage } from "@/components/pages/upcoming-exhibitions";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/cn/upcoming-exhibitions")({
  beforeLoad: ({ search }) => redirectLegacyLang("/upcoming-exhibitions", search),
  head: () => seoHead("/upcoming-exhibitions", "cn"),
  component: UpcomingExhibitionsPage,
});
