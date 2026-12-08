import { createFileRoute } from "@tanstack/react-router";
import { YiwuPage } from "@/components/pages/yiwu-commodities-fair-buyer-support";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/yiwu-commodities-fair-buyer-support")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/yiwu-commodities-fair-buyer-support", search),
  head: () => seoHead("/yiwu-commodities-fair-buyer-support", "en"),
  component: YiwuPage,
});
