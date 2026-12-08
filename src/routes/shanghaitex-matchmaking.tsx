import { createFileRoute } from "@tanstack/react-router";
import { ShanghaitexPage } from "@/components/pages/shanghaitex-matchmaking";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/shanghaitex-matchmaking")({
  // Language is the path now, so this route is unconditionally English.
  beforeLoad: ({ search }) => redirectLegacyLang("/shanghaitex-matchmaking", search),
  head: () => seoHead("/shanghaitex-matchmaking", "en"),
  component: ShanghaitexPage,
});
