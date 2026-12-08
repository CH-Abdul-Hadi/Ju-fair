import { t, type Lang } from "@/translations";
import { EXHIBITION_ROUTES, type RoutePath } from "@/lib/i18n/paths";
import { upcomingExpos } from "@/lib/content/upcoming-expos";

/** Labels shared by visible navigation and BreadcrumbList structured data. */
export function breadcrumbLabel(path: RoutePath, lang: Lang): string {
  const tx = t(lang);
  const labels: Partial<Record<RoutePath, string>> = {
    "/": tx.nav.home,
    "/about": tx.nav.about,
    "/services": tx.nav.services,
    "/upcoming-exhibitions": tx.nav.upcomingExhibitions,
    "/experience": tx.nav.experience,
    "/global-network": tx.nav.globalNetwork,
    "/partner": tx.nav.partner,
    "/contact": tx.nav.contact,
    "/faqs": tx.footer.links.faqs,
    "/privacy": tx.footer.links.privacy,
    "/terms": tx.footer.links.terms,
  };
  const exhibitionIndex = (EXHIBITION_ROUTES as readonly string[]).indexOf(path);
  const expo = upcomingExpos.find((item) => item.path === path);
  return (
    labels[path] ??
    tx.exhibitions.items[exhibitionIndex]?.title ??
    expo?.title[lang === "cn" ? 1 : 0] ??
    tx.nav.home
  );
}

export type BreadcrumbStep = { path: RoutePath; label: string };

/**
 * The trail from Home to `path`. The single source for both the visible
 * breadcrumb and the BreadcrumbList JSON-LD, so the two can never disagree.
 * Expo detail pages sit under /upcoming-exhibitions; every other page sits
 * directly under Home.
 */
export function breadcrumbTrail(path: RoutePath, lang: Lang): BreadcrumbStep[] {
  const paths: RoutePath[] = ["/"];
  if (upcomingExpos.some((item) => item.path === path)) paths.push("/upcoming-exhibitions");
  if (path !== "/") paths.push(path);
  return paths.map((step) => ({ path: step, label: breadcrumbLabel(step, lang) }));
}
