/**
 * Chinese mirror of /global-network.
 *
 * Renders the *same* component as the English route — the page reads its
 * copy through useLanguage(), which resolves the language from this path.
 * Importing the component rather than duplicating it is what guarantees the
 * two languages can never drift apart structurally.
 */
import { createFileRoute } from "@tanstack/react-router";
import { NetworkPage } from "@/components/pages/global-network";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/cn/global-network")({
  beforeLoad: ({ search }) => redirectLegacyLang("/global-network", search),
  head: () => seoHead("/global-network", "cn"),
  component: NetworkPage,
});
