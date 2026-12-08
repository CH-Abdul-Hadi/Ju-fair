import { createFileRoute } from "@tanstack/react-router";
import { ExpoDetailPage } from "@/components/pages/expo-detail";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/cn/agritech-china-2027")({
  beforeLoad: ({ search }) => redirectLegacyLang("/agritech-china-2027", search),
  head: () => seoHead("/agritech-china-2027", "cn"),
  component: () => <ExpoDetailPage eventId="agritech" />,
});
