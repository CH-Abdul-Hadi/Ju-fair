import { LegalDocument } from "@/components/sections/LegalDocument";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";

export function TermsPage() {
  const { lang } = useLanguage();
  return <LegalDocument doc={t(lang).legal.terms} />;
}
