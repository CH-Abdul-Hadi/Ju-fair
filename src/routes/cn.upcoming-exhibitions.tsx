import { createFileRoute } from "@tanstack/react-router";
import { UpcomingExhibitionsPage } from "./upcoming-exhibitions";
import { seoHead } from "@/lib/seo";
import { redirectLegacyLang } from "@/lib/langRedirect";

export const Route = createFileRoute("/cn/upcoming-exhibitions")({
  beforeLoad: ({ search }) => redirectLegacyLang("/upcoming-exhibitions", search),
  head: () => seoHead("/upcoming-exhibitions", "cn"),
  component: UpcomingExhibitionsPage,
});
