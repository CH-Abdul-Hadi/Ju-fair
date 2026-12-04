import { t, type Lang } from "@/translations";
import { EXHIBITION_ROUTES, type RoutePath } from "@/lib/paths";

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
  return labels[path] ?? tx.exhibitions.items[exhibitionIndex]?.title ?? tx.nav.home;
}
