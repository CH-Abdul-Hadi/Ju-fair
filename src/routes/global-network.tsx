import { createFileRoute } from "@tanstack/react-router";
import { redirectRetiredRoute } from "@/lib/i18n/langRedirect";

// Retired: the network content now lives on /about#global-network.
export const Route = createFileRoute("/global-network")({
  beforeLoad: ({ search }) => redirectRetiredRoute("/about", "en", search, "global-network"),
});
