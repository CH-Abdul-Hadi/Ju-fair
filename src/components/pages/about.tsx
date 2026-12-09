import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, Gem, Eye, Flag, Globe2, Handshake, Scale, Target, Users } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { NetworkSections } from "@/components/pages/global-network";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/about.css";

const valueIcons = [Gem, Scale, Users, ChartNoAxesColumnIncreasing];
const summaryIcons = [CalendarDays, Handshake, Globe2, ChartNoAxesColumnIncreasing];
const timelineIcons = [Flag, CalendarDays, Globe2, ChartNoAxesColumnIncreasing];

export function AboutPage() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const tx = copy.about;

  return (
    <SiteLayout className="about-page overflow-x-clip">
      <section className="about-hero" aria-labelledby="about-title">
        <OptimizedImage
          src="/Expo/expo2.jpeg"
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 768px) 75vw, 100vw"
          className="about-hero-photo"
        />
        <svg className="about-hero-shape" viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="about-hero-navy" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--primary-dark)" /><stop offset="1" stopColor="var(--primary)" /></linearGradient></defs>
          <path d="M0 0H1030C865 76 746 190 624 342C510 483 334 514 0 470Z" fill="url(#about-hero-navy)" />
          <path d="M0 470C334 514 510 483 624 342C746 190 865 76 1030 0" stroke="var(--accent)" strokeWidth="5" fill="none" opacity="0.7" />
          <path d="M0 470C235 505 380 491 490 455C355 497 196 499 0 493Z" fill="var(--accent)" />
        </svg>
        <div className="about-container about-hero-content">
          <PageBreadcrumb className="about-breadcrumb" />
          <p className="about-eyebrow">{tx.hero.eyebrow}</p>
          <h1 id="about-title">JU Fair <span>Global</span></h1>
          <p className="about-hero-description">{tx.hero.subtitle}</p>
          <div className="about-hero-actions">
            <LocalizedLink to="/services" className="about-button about-button-gold">{copy.nav.services}<ArrowRight size={17} aria-hidden="true" /></LocalizedLink>
            <LocalizedLink to="/contact" className="about-button about-button-outline">{copy.nav.contact}<ArrowRight size={17} aria-hidden="true" /></LocalizedLink>
          </div>
        </div>
      </section>

      <section className="about-story" aria-labelledby="about-story-title">
        <div className="about-container">
          <div className="about-story-grid">
            <div>
              <p className="about-eyebrow">{tx.story.eyebrow}</p>
              <h2 id="about-story-title">{lang === "en" ? <>Building Bridges<br />in Global Trade</> : tx.story.title}</h2>
              <span className="about-title-rule" aria-hidden="true" />
              <p>{tx.story.p1}</p>
              <p>{tx.story.p2}</p>
              <p className="about-story-quote">{tx.story.missionStatement}</p>
            </div>
            <div className="about-story-photo-wrap">
              <OptimizedImage
                src="/Expo/expo1.jpeg"
                alt="International delegates gathered at a trade exhibition pavilion"
                width={1038}
                height={692}
                loading="lazy"
                sizes="(min-width: 1024px) 48vw, 94vw"
                className="about-story-photo"
              />
            </div>
          </div>
          <ul className="about-summary">
            {tx.story.summary.map((item, index) => {
              const Icon = summaryIcons[index];
              return <li key={item.label}><Icon size={32} strokeWidth={1.6} aria-hidden="true" /><div><span>{item.label}</span><strong>{item.value}</strong></div></li>;
            })}
          </ul>
          <LocalizedLink to="/about" hash="global-network" className="about-network-jump">{copy.globalNetwork.hero.title}<ArrowRight size={16} aria-hidden="true" /></LocalizedLink>
        </div>
      </section>

      <section className="about-mission" aria-labelledby="about-mission-title">
        <div className="about-mission-panel">
          <div className="about-section-heading">
            <p className="about-eyebrow">{tx.mission.eyebrow}</p>
            <h2 id="about-mission-title">{tx.mission.title}</h2>
            <p>{tx.mission.description}</p>
          </div>
          <div className="about-mission-grid">
            {tx.mission.cards.map((item, index) => {
              const Icon = index === 0 ? Target : Eye;
              return <article className="about-purpose-card" key={item.title}>
                <span className="about-purpose-icon"><Icon size={38} strokeWidth={1.6} aria-hidden="true" /></span>
                <div><h3>{item.title}</h3><p>{item.desc}</p></div>
                <svg viewBox="0 0 600 42" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C120 0 160 55 300 35C430 12 510 30 600 15V42H0Z" fill="#e3f2ff" /><path d="M0 21C130 5 180 53 310 41C430 26 530 42 600 24V42H0Z" fill="#f4faff" /></svg>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section className="about-values" aria-labelledby="about-values-title">
        <div className="about-container">
          <div className="about-section-heading">
            <p className="about-eyebrow">{tx.values.eyebrow}</p>
            <h2 id="about-values-title">{tx.values.title}</h2>
            <span className="about-title-rule" aria-hidden="true" />
          </div>
          <div className="about-values-grid">
            {tx.values.items.map((item, index) => {
              const Icon = valueIcons[index];
              return <article className="about-value-card" key={item.title}><Icon size={44} strokeWidth={1.5} aria-hidden="true" /><h3>{item.title}</h3><p>{item.desc}</p></article>;
            })}
          </div>
        </div>
      </section>

      <section className="about-timeline" aria-labelledby="about-timeline-title">
        <OptimizedImage src="/images/why-choose-globe.webp" alt="" aria-hidden="true" width={1100} height={733} loading="lazy" className="about-timeline-globe" sizes="50vw" />
        <div className="about-container">
          <div className="about-section-heading">
            <p className="about-eyebrow">{tx.timeline.eyebrow}</p>
            <h2 id="about-timeline-title">{tx.timeline.title}</h2>
            <p>{tx.timeline.subtitle}</p>
          </div>
          <ol className="about-timeline-events">
            {tx.timeline.events.map((item, index) => {
              const Icon = timelineIcons[index];
              return <li key={item.year}><span className="about-timeline-icon"><Icon size={25} strokeWidth={1.7} aria-hidden="true" /></span><p className="about-timeline-year">{item.year}</p><h3>{item.t}</h3><p>{item.d}</p></li>;
            })}
          </ol>
        </div>
      </section>
      <NetworkSections />
    </SiteLayout>
  );
}
