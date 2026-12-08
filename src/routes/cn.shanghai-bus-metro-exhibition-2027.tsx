import { createFileRoute } from "@tanstack/react-router";
import { ExpoDetailPage } from "@/components/pages/expo-detail";
import { seoHead } from "@/lib/seo/seo";
import { redirectLegacyLang } from "@/lib/i18n/langRedirect";

export const Route = createFileRoute("/cn/shanghai-bus-metro-exhibition-2027")({
  beforeLoad: ({ search }) => redirectLegacyLang("/shanghai-bus-metro-exhibition-2027", search),
  head: () => seoHead("/shanghai-bus-metro-exhibition-2027", "cn"),
  component: () => <ExpoDetailPage eventId="busmetro" />,
});
