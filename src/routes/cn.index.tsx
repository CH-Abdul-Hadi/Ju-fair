/**
 * Chinese mirror of /.
 *
 * Renders the *same* component as the English route — the page reads its
 * copy through useLanguage(), which resolves the language from this path.
 * Importing the component rather than duplicating it is what guarantees the
 * two languages can never drift apart structurally.
 */
import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/pages/index";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/cn/")({
  beforeLoad: ({ search }) => redirectLegacyLang("/", search),
  head: () => seoHead("/", "cn"),
  component: Home,
});
