import { ArrowRight, Database, Handshake, Mail, Megaphone, Users } from "lucide-react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/home-services.css";

const outreachIcons = [Database, Mail, Megaphone, Handshake];

export function HomeServicesHero() {
  const { lang } = useLanguage();
  const tx = t(lang).home.services;

  return (
    <div className="home-services-banner">
      <OptimizedImage
        src="/images/buyer-recruitment-port.webp"
        alt=""
        aria-hidden="true"
        width={1200}
        height={800}
        loading="lazy"
        className="home-services-image"
        sizes="100vw"
      />
      <div className="home-services-image-wash" aria-hidden="true" />
      <div className="home-services-intro">
        <p className="home-services-eyebrow">{tx.eyebrow}</p>
        <h2 id="home-services-title">
          {lang === "en" ? <>Helping Buyers<span>Expand Globally</span></> : tx.title}
        </h2>
        <p className="home-services-description">{tx.description}</p>
        <LocalizedLink to="/services" className="home-services-link home-services-link-primary">
          {tx.featured.link}
          <ArrowRight size={18} aria-hidden="true" />
        </LocalizedLink>
      </div>

      <div className="home-services-recruitment">
        <svg className="home-services-panel-shape" viewBox="0 0 640 320" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0H620Q640 0 640 20V300Q640 320 620 320H20Q0 320 2 298L30 20Q32 0 50 0Z" />
        </svg>
        <div className="home-services-featured">
          <Users size={38} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
          <h3>{lang === "en" ? <>International Buyer<span>Recruitment</span></> : tx.featured.title}</h3>
          <p>{tx.featured.desc}</p>
          <LocalizedLink to="/services" className="home-services-link home-services-link-gold">
            {tx.featured.link}
            <ArrowRight size={18} aria-hidden="true" />
          </LocalizedLink>
        </div>
        <ul className="home-services-outreach">
          {tx.featured.points.map((point, index) => {
            const Icon = outreachIcons[index];
            return (
              <li key={point}>
                <span className="home-services-outreach-icon"><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></span>
                <span>{point}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
