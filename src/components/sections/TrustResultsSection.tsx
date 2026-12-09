import { ArrowRight, ClipboardCheck, Handshake, ReceiptText, Users } from "lucide-react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { EXHIBITION_ROUTES } from "@/lib/i18n/paths";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/trust-results.css";

const logos = [
  { name: "Canton Fair", src: "/logos/cantonFair.png", width: 425, height: 128 },
  { name: "Hannover Messe", src: "/logos/hm_logo_col.png", width: 170, height: 170, square: true },
  { name: "bauma", src: "/logos/bauma-logo.svg", width: 300, height: 89 },
  { name: "Gulfood", src: "/logos/Gulfood.png", width: 197, height: 128 },
  { name: "GFU - Home of IFA", src: "/logos/GFU.png", width: 443, height: 128 },
];
const resultIcons = [Users, ClipboardCheck, Handshake, ReceiptText];

export function TrustResultsSection() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const tx = copy.home;
  const stats = copy.experience.results.stats;
  const contexts = [tx.trust.eyebrow, copy.experience.exhibitions.title, tx.proof.items[1].event, tx.proof.items[2].event];

  return (
    <section className="trust-results-section" aria-labelledby="trust-results-title">
      <svg className="trust-results-top-wave" viewBox="0 0 500 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110C170 128 320 78 500 0H470C280 84 120 100 0 96Z" fill="var(--accent)" opacity="0.09" />
      </svg>
      <div className="trust-results-container">
        <div className="trust-results-heading">
          <p className="trust-results-eyebrow">{tx.trust.eyebrow}</p>
          <h2 id="trust-results-title">{lang === "en" ? <>Trusted by 3,000+<span>International Buyers</span></> : tx.trust.title}</h2>
          <p>{tx.trust.description}</p>
        </div>

        <ul className="trust-results-logos" aria-label={copy.experience.exhibitions.title}>
          {logos.map((logo) => (
            <li key={logo.name}>
              <OptimizedImage
                src={logo.src}
                alt={logo.name}
                width={logo.width}
                height={logo.height}
                loading="lazy"
                sizes="160px"
                className={logo.square ? "is-square" : ""}
              />
            </li>
          ))}
        </ul>

        <div className="trust-proof-heading">
          <span className="trust-results-rule" aria-hidden="true" />
          <h3 id="trust-proof-title">{lang === "en" ? <>What That Work <span>Actually Produced</span></> : tx.proof.title}</h3>
          <p>{tx.proof.description}</p>
        </div>

        <ul className="trust-results-stats" aria-labelledby="trust-proof-title">
          {stats.map((stat, index) => {
            const Icon = resultIcons[index];
            return (
              <li key={stat.label}>
                <span className="trust-result-icon"><Icon size={34} strokeWidth={1.7} aria-hidden="true" /></span>
                <div>
                  <p className="trust-result-value">{stat.n}</p>
                  <p className="trust-result-label">{stat.label}</p>
                  <p className="trust-result-context">{contexts[index]}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="trust-result-links">
          {tx.proof.items.map((item, index) => (
            <LocalizedLink key={item.event} to={EXHIBITION_ROUTES[index]} title={item.desc}>{item.event}</LocalizedLink>
          ))}
          <LocalizedLink to="/experience" className="trust-all-cases">{tx.proof.cta}<ArrowRight size={15} aria-hidden="true" /></LocalizedLink>
        </div>

        <div className="trust-results-panorama">
          <OptimizedImage
            src="/Expo/expo4.jpeg"
            alt="International visitors meeting exhibitors at a trade show"
            width={1280}
            height={853}
            loading="lazy"
            sizes="94vw"
          />
        </div>
      </div>
    </section>
  );
}
