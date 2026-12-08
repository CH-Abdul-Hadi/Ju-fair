import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Cloud,
  Cpu,
  Flame,
  MapPin,
  ShieldCheck,
  TriangleAlert,
  Factory,
  Package,
  ShoppingBag,
  TrainFront,
  Globe2,
  ExternalLink,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { useLanguage } from "@/hooks/useLanguage";
import { upcomingExpos, expoHash, type UpcomingExpo } from "@/lib/content/upcoming-expos";
import "@/styles/expo-detail.css";
import { ExpoEnquiryProvider, useExpoEnquiry } from "@/components/expo/ExpoEnquiry";

export function ExpoDetailPage({ eventId }: { eventId: UpcomingExpo["id"] }) {
  return (
    <ExpoEnquiryProvider>
      <ExpoDetailContent eventId={eventId} />
    </ExpoEnquiryProvider>
  );
}

function ExpoDetailContent({ eventId }: { eventId: UpcomingExpo["id"] }) {
  const { openEnquiry } = useExpoEnquiry();
  const { lang } = useLanguage();
  const l = lang === "cn" ? 1 : 0;
  const copy = (en: string, cn: string) => (l ? cn : en);
  const event = upcomingExpos.find((expo) => expo.id === eventId)!;
  const related = upcomingExpos.filter((expo) => expo.id !== eventId);
  const topicIcons =
    event.id === "data"
      ? [BarChart3, Cpu, Cloud]
      : event.id === "edrr"
        ? [ShieldCheck, Flame, TriangleAlert]
        : event.industry === "textile"
          ? [Factory, Cpu, Package]
          : event.industry === "transport"
            ? [TrainFront, Cpu, Globe2]
            : [ShoppingBag, Package, Globe2];

  return (
    <SiteLayout className="expo-detail-layout">
      <div className="expo-detail">
        <section className="expo-detail-hero" id={expoHash(event.id)}>
          <div className="container-x expo-detail-hero-grid">
            <div className="expo-detail-intro">
              <PageBreadcrumb className="mb-5" />
              <LocalizedLink
                to="/upcoming-exhibitions"
                hash="featured-exhibitions"
                className="expo-detail-back"
              >
                <ArrowLeft size={16} /> {copy("All upcoming exhibitions", "所有即将举办的展会")}
              </LocalizedLink>
              <h1>{event.title[l]}</h1>
              <p className="expo-detail-lede">{event.description[l]}</p>
              <div className="expo-detail-meta">
                <span>
                  <CalendarDays size={19} /> {event.date[l]}
                </span>
                <span>
                  <MapPin size={19} /> {event.city[l]}
                </span>
                {event.venue && <span className="expo-detail-venue">{event.venue[l]}</span>}
              </div>
              <button
                type="button"
                onClick={() => openEnquiry({ expoId: event.id })}
                aria-haspopup="dialog"
                className="btn-primary"
              >
                {copy("Enquire Now", "立即咨询")} <ArrowRight size={18} />
              </button>
              {event.officialWebsite && (
                <a
                  className="expo-detail-official"
                  href={event.officialWebsite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy("Official website", "官方网站")}: {event.officialWebsite.label}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              )}
            </div>
            <div className={`expo-detail-photo expo-detail-photo-${event.id}`}>
              <OptimizedImage
                src={event.image}
                alt={
                  event.partner
                    ? copy(
                        `Illustrative industry artwork for ${event.title[0]}`,
                        `${event.title[1]}行业主题示意图`,
                      )
                    : ""
                }
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 900px) 46vw, 100vw"
              />
              <div className="expo-detail-photo-caption">
                <strong>{event.banner.replaceAll("\n", " ")}</strong>
                <span>{event.city[l]} · 2027</span>
              </div>
            </div>
          </div>
        </section>

        <section className="expo-detail-overview" aria-labelledby="expo-overview">
          <div className="container-x expo-detail-overview-inner">
            <div className="expo-detail-overview-copy">
              <h2 id="expo-overview">{copy("About the exhibition", "展会介绍")}</h2>
              <p>{event.description[l]}</p>
              <p>
                {copy(
                  "Explore participation with JU Fair Global. Our team can help you discuss exhibition booth consultation, international delegation support and business matching for this event.",
                  "与 JU Fair Global 一起了解参展机会。我们的团队可与您讨论本次展会的展位咨询、国际代表团支持及商务配对服务。",
                )}
              </p>
              <h3>{copy("Exhibition focus", "展会主题")}</h3>
              <ul className="expo-detail-topics">
                {event.tags[l].map((tag, index) => {
                  const Icon = topicIcons[index % topicIcons.length];
                  return (
                    <li key={tag}>
                      <Icon size={27} strokeWidth={1.8} aria-hidden="true" />
                      {tag}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="expo-detail-overview-art" aria-hidden="true">
              <OptimizedImage
                src="/images/expo-global-connections.webp"
                deferUntilVisible
                sizes="(max-width: 767px) 120vw, (min-width: 1200px) 732px, 61vw"
                alt=""
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </section>

        <section className="expo-detail-related" aria-labelledby="expo-related">
          <div className="container-x">
            <div className="expo-detail-related-heading">
              <h2 id="expo-related">{copy("Explore more exhibitions", "探索更多展会")}</h2>
              <LocalizedLink to="/upcoming-exhibitions">
                {copy("View all exhibitions", "查看所有展会")} <ArrowRight size={17} />
              </LocalizedLink>
            </div>
            <div className="expo-detail-related-grid">
              {related.map((expo) => (
                <LocalizedLink
                  to={expo.path}
                  hash={expoHash(expo.id)}
                  key={expo.id}
                  className="expo-detail-related-item"
                >
                  <OptimizedImage
                    src={expo.image}
                    deferUntilVisible
                    alt=""
                    width={600}
                    height={380}
                    sizes="(min-width: 768px) 44vw, 92vw"
                  />
                  <div>
                    <div className="expo-detail-related-meta">
                      <span>
                        <CalendarDays size={16} aria-hidden="true" />
                        {expo.date[l]}
                      </span>
                      <span>
                        <MapPin size={16} aria-hidden="true" />
                        {expo.city[l]}
                      </span>
                    </div>
                    <h3>{expo.title[l]}</h3>
                    <span>
                      {copy("View Details", "查看详情")} <ArrowRight size={17} />
                    </span>
                  </div>
                </LocalizedLink>
              ))}
            </div>
          </div>
          <svg
            className="expo-detail-waves"
            viewBox="0 0 1440 180"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 50C310-35 540 160 1000 85c175-28 300-65 440-85v180H0Z" fill="#e6f0ff" />
            <path d="M0 88C310-15 600 190 1050 110c180-30 275-68 390-92v162H0Z" fill="#d4e5ff" />
            <path d="M0 123C350 38 600 215 1090 147c170-23 275-57 350-85v118H0Z" fill="#c6ddfc" />
          </svg>
        </section>
      </div>
    </SiteLayout>
  );
}
