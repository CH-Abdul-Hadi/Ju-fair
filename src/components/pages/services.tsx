import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import {
  Users,
  Handshake,
  Headphones,
  Building2,
  ArrowRight,
  CircleArrowRight,
  Database,
  Mail,
  Share2,
  PanelsTopLeft,
  CalendarDays,
  Languages,
  ChartNoAxesCombined,
  BedDouble,
  CarFront,
  Layers,
  Target,
  Globe2,
} from "lucide-react";
import "@/styles/services.css";

const serviceIcons = [Users, Handshake, Headphones, Building2];
const pointIcons = [
  [Database, Mail, Share2, PanelsTopLeft, Handshake],
  [CalendarDays, Users, Languages, ChartNoAxesCombined],
  [Mail, BedDouble, CarFront],
  [Users, Layers, CalendarDays, ChartNoAxesCombined],
];
const serviceImages = [
  { src: "/Expo/expo2.jpeg", alt: "International buyers meeting exhibitors on the show floor" },
  {
    src: "/images/business-deal.webp",
    alt: "Business partners celebrating a successful matchmaking meeting",
  },
  {
    src: "/images/networking-evening.webp",
    alt: "International buyers at an evening networking reception",
  },
  {
    src: "/Expo/expo1.jpeg",
    alt: "Exhibitors and international delegates at an exhibition pavilion",
  },
];
const labels = {
  en: ["Core Service", "Match & Connect", "Buyer Experience", "Global Reach"],
  cn: ["核心服务", "精准对接", "买家体验", "全球拓展"],
};

function ServiceWaves() {
  return (
    <svg
      className="services-waves"
      viewBox="0 0 1440 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d={`M-80 ${115 + i * 6} C220 ${-15 + i * 9}, 300 ${360 - i * 2}, 780 ${210 + i * 3} S1220 ${300 - i * 8}, 1510 ${30 + i * 5}`}
        />
      ))}
    </svg>
  );
}

export function ServicesPage() {
  const { lang } = useLanguage();
  const tx = t(lang).services;
  const cn = lang === "cn";
  return (
    <SiteLayout className="services-page">
      <section className="services-hero" aria-labelledby="services-title">
        <OptimizedImage
          src="/hero.webp"
          alt=""
          aria-hidden="true"
          width={1774}
          height={887}
          loading="eager"
          fetchPriority="high"
          className="services-hero-world"
        />
        <div className="services-hero-wash" aria-hidden="true" />
        <div className="services-hero-art" aria-hidden="true">
          <div className="services-hero-photo">
            <OptimizedImage
              src="/Expo/expo4.jpeg"
              alt=""
              width={800}
              height={600}
              loading="eager"
              sizes="(min-width: 768px) 38vw, 85vw"
            />
          </div>
          <span className="services-hero-ribbon" />
        </div>
        <div className="services-container services-hero-inner">
          <PageBreadcrumb className="services-breadcrumb" />
          <div className="services-hero-copy">
            <p className="services-hero-label">{tx.hero.eyebrow}</p>
            <h1 id="services-title">
              {cn ? (
                tx.hero.title
              ) : (
                <>
                  Buyer Recruitment
                  <br />
                  &amp; Beyond <span className="services-gold-stroke" aria-hidden="true" />
                </>
              )}
            </h1>
            <p className="services-hero-description">{tx.hero.subtitle}</p>
            <div className="services-hero-actions">
              <a href="#service-1" className="services-button">
                {cn ? "探索我们的服务" : "Explore Our Services"}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <LocalizedLink to="/experience" className="services-button services-button-outline">
                <CircleArrowRight size={23} aria-hidden="true" />
                {cn ? "查看服务概览" : "View Overview"}
              </LocalizedLink>
            </div>
          </div>
        </div>
        <svg
          className="services-hero-curve"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 65C280 0 310 27 650 26S1170 45 1440 10V70H0Z" />
        </svg>
      </section>
      {tx.items.map((service, index) => {
        const Icon = serviceIcons[index];
        return (
          <section
            id={`service-${index + 1}`}
            key={service.title}
            className={`services-section services-section-${index + 1} ${index % 2 ? "services-section-dark" : "services-section-light"}`}
            aria-labelledby={`service-title-${index}`}
          >
            <ServiceWaves />
            <span className="services-dots" aria-hidden="true" />
            <div className="services-container services-row">
              <div className="services-copy">
                <div className="services-section-label">
                  <span className="services-icon">
                    <Icon size={31} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span>
                    {String(index + 1).padStart(2, "0")} / {labels[lang][index]}
                  </span>
                </div>
                <h2 id={`service-title-${index}`}>{service.title}</h2>
                <div className="services-heading-rule" aria-hidden="true" />
                <p className="services-description">{service.desc}</p>
                <ul className={`services-points ${index === 1 ? "services-points-grid" : ""}`}>
                  {service.points.map((point, pointIndex) => {
                    const PointIcon = pointIcons[index][pointIndex];
                    return (
                      <li key={point}>
                        <PointIcon size={23} strokeWidth={1.6} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    );
                  })}
                </ul>
                <LocalizedLink to="/contact" className="services-button services-start">
                  {service.cta}
                  <ArrowRight size={20} aria-hidden="true" />
                </LocalizedLink>
              </div>
              <div className="services-visual">
                <div className="services-photo-frame">
                  <OptimizedImage
                    src={serviceImages[index].src}
                    alt={serviceImages[index].alt}
                    width={800}
                    height={700}
                    sizes="(min-width: 768px) 45vw, 90vw"
                    loading="lazy"
                    className="services-photo"
                  />
                </div>
                {index < 2 && (
                  <div className="services-roi">
                    <span className="services-roi-icon">
                      <Target size={35} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="services-roi-label">{service.floatingLabel}</span>
                      <strong>{service.floatingValue}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}
      <section className="services-case-studies">
        <div className="services-container services-case-inner">
          <Globe2 size={66} strokeWidth={1.15} className="services-case-globe" aria-hidden="true" />
          <p>
            {cn
              ? "了解我们的服务如何落地：查看"
              : "See how these services work in practice: explore our "}
            <LocalizedLink to="/experience">
              {cn ? "展会案例与成果" : "exhibition case studies and results"}
            </LocalizedLink>
            {cn ? "，并了解支持买家邀约的" : " and the "}
            <LocalizedLink to="/about" hash="global-network">
              {cn ? "全球买家网络" : "global buyer network behind our recruitment"}
            </LocalizedLink>
            {cn ? "。" : "."}
          </p>
          <LocalizedLink to="/experience" className="services-button services-case-button">
            {cn ? "查看案例" : "View Case Studies"}
            <ArrowRight size={18} aria-hidden="true" />
          </LocalizedLink>
        </div>
      </section>
    </SiteLayout>
  );
}
