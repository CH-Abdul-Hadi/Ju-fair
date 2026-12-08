import { useRouterState } from "@tanstack/react-router";
import { useLanguage } from "@/hooks/useLanguage";
import { breadcrumbTrail } from "@/lib/seo/breadcrumbs";
import { stripLang } from "@/lib/i18n/paths";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";

/**
 * Visible breadcrumb for inner pages, rendered inside each page's hero so it
 * sits on the hero background under the fixed header. Built from the same
 * trail as the BreadcrumbList JSON-LD in src/lib/seo/schema.ts.
 */
export function PageBreadcrumb({ className = "" }: { className?: string }) {
  const { lang } = useLanguage();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const path = stripLang(pathname);
  if (path === "/") return null;
  const trail = breadcrumbTrail(path, lang);

  return (
    <nav aria-label={lang === "cn" ? "面包屑导航" : "Breadcrumb"} className={className}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-5 text-white/70">
        {trail.map((step, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={step.path} className="flex min-w-0 max-w-full items-center gap-x-2">
              {last ? (
                // One line, ellipsised: long expo titles repeat in full in the
                // h1 directly below, so the crumb only needs to be recognisable.
                <span aria-current="page" title={step.label} className="truncate text-white/90">
                  {step.label}
                </span>
              ) : (
                <>
                  <LocalizedLink
                    to={step.path}
                    activeOptions={{ exact: true }}
                    className="underline-offset-4 hover:text-accent hover:underline focus-visible:underline"
                  >
                    {step.label}
                  </LocalizedLink>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
