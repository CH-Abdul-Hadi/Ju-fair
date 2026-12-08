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
    const event = upcomingExpos.find((expo) => expoHash(expo.id) === hash.replace(/^#/, ""));
    if (event) {
      void navigate({
        to: localizedPath(event.path, lang),
        hash: expoHash(event.id),
        replace: true,
      });
    }
  }, [hash, lang, navigate]);
  return null;
}
