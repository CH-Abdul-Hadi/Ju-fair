import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/cn/agritech-china-2027")({
  beforeLoad: ({ search }) => {
    // Forward campaign and tracking parameters (utm_* etc.); only the legacy
    // `lang` switch is consumed here.
    const { lang, ...rest } = search as Record<string, unknown>;
    throw redirect({
      to: lang === "en" ? "/upcoming-exhibitions" : "/cn/upcoming-exhibitions",
      search: rest as never,
      hash: "featured-exhibitions",
      replace: true,
      statusCode: 301,
    });
  },
});
