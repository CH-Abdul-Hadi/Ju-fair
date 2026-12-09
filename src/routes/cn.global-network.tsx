import { createFileRoute } from "@tanstack/react-router";
import { redirectRetiredRoute } from "@/lib/i18n/langRedirect";

// Retired: the network content now lives on /cn/about#global-network.
export const Route = createFileRoute("/cn/global-network")({
  beforeLoad: ({ search }) => redirectRetiredRoute("/about", "cn", search, "global-network"),
});
