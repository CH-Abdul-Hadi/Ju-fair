import { createFileRoute } from "@tanstack/react-router";
import { NetworkPage } from "@/components/pages/global-network";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/global-network")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/global-network", search),
  head: () => seoHead("/global-network", "en"),
  component: NetworkPage,
});
