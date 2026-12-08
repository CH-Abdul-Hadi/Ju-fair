import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { upcomingExpos, expoHash } from "@/lib/content/upcoming-expos";
import { localizedPath } from "@/lib/i18n/paths";
import { useLanguage } from "@/hooks/useLanguage";

/** Preserve the originally shared listing hash links alongside dedicated URLs. */
export function ExpoHashRedirect() {
  const hash = useRouterState({ select: (state) => state.location.hash });
  const navigate = useNavigate();
  const { lang } = useLanguage();
  useEffect(() => {
    const id = hash.replace(/^#/, "");
    const event = upcomingExpos.find((expo) => expoHash(expo.id) === id);
    if (event) {
      void navigate({
        to: localizedPath(event.path, lang),
        hash: expoHash(event.id),
        replace: true,
      });
    } else if (id.startsWith("expo-")) {
      // A retired event (e.g. #expo-agritech) or a mistyped one: land on the
      // current lineup instead of a dead anchor at the top of the page.
      void navigate({
        to: localizedPath("/upcoming-exhibitions", lang),
        hash: "featured-exhibitions",
        replace: true,
      });
    }
  }, [hash, lang, navigate]);
  return null;
}
