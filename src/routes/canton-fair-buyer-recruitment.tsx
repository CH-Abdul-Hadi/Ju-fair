import { createFileRoute } from "@tanstack/react-router";
import { CantonFairPage } from "@/components/pages/canton-fair-buyer-recruitment";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/canton-fair-buyer-recruitment")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/canton-fair-buyer-recruitment", search),
  head: () => seoHead("/canton-fair-buyer-recruitment", "en"),
  component: CantonFairPage,
});
