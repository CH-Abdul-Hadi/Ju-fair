import { OptimizedImage } from "@/components/media/OptimizedImage";
import { imageManifest } from "@/lib/content/image-manifest";

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Diamond,
  Globe2,
  Handshake,
  Headphones,
  MapPin,
  Store,
  Users,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { upcomingExpos, expoHash } from "@/lib/content/upcoming-expos";
import { useLanguage } from "@/hooks/useLanguage";
import { ExpoEnquiryProvider, useExpoEnquiry } from "@/components/expo/ExpoEnquiry";
import { ExpoHashRedirect } from "@/components/expo/ExpoHashRedirect";
import { ExhibitionContact } from "@/components/expo/ExhibitionContact";

import "@/styles/exhibitions.css";

export function UpcomingExhibitionsPage() {
  return (
    <ExpoEnquiryProvider>
      <UpcomingExhibitionsContent />
    </ExpoEnquiryProvider>
  );
}

function UpcomingExhibitionsContent() {
  const { openEnquiry } = useExpoEnquiry();
  const { lang } = useLanguage();
  const cn = lang === "cn";
  const l = cn ? 1 : 0;
  const copy = (en: string, zh: string) => (cn ? zh : en);
  const [industry, setIndustry] = useState("all");
  const [time, setTime] = useState("upcoming");
  // Every listed event is in China, so "today" is the event-local date in
  // Shanghai. Using one fixed timezone also makes the server render and the
  // visitor's hydration agree, whatever the visitor's own timezone.
  const [today] = useState(() =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai" }).format(new Date()),
  );
  const filtered = upcomingExpos.filter(
    (event) =>
      (industry === "all" || industry === event.industry) &&
      (time === "all" ||
        (time === "upcoming"
          ? event.end === null || event.end >= today
          : event.end !== null && event.end < today)),
  );
  const industries = [
    { value: "rescue", label: copy("Emergency & Rescue", "应急救援") },
    { value: "technology", label: copy("Digital Technology", "数字技术") },
    { value: "trade", label: copy("International Trade", "国际贸易") },
    { value: "consumer", label: copy("Consumer Goods", "消费品") },
    { value: "textile", label: copy("Textiles & Apparel", "纺织与服装") },
    { value: "transport", label: copy("Transport & Mobility", "交通与出行") },
  ];
  const services = [
    { icon: Store, text: copy("Exhibition Booth Consultation", "展位咨询") },
    { icon: Users, text: copy("International Delegation Support", "国际代表团支持") },
    { icon: Handshake, text: copy("Business Matching", "商务配对") },
    {
      icon: Headphones,
      text: copy("Business Assistance (Translation & Support)", "商务协助（翻译与支持）"),
    },
    { icon: Globe2, text: copy("Strategic Partnerships & Networking", "战略合作与人脉拓展") },
  ];

  return (
    <SiteLayout>
      <ExpoHashRedirect />
      <div className="exhibitions-page">
        <section className="exhibitions-hero">
          <OptimizedImage
            className="exhibitions-hero-image"
            src="/images/exhibitions-hero.jpg"
            sources={[
              {
                media: "(max-width: 480px)",
                type: "image/avif",
                srcSet: imageManifest["/images/exhibitions-hero-mobile"].avif,
                sizes: "max(100vw, 77.34375svh)",
              },
              {
                media: "(max-width: 480px)",
                type: "image/webp",
                srcSet: imageManifest["/images/exhibitions-hero-mobile"].webp,
                sizes: "max(100vw, 77.34375svh)",
              },
            ]}
            sizes="(max-width: 767px) 120svh, 70vw"
            loading="eager"
            alt=""
            fetchPriority="high"
          />
          <div className="exhibitions-hero-shade" />
          <div className="container-x exhibitions-hero-content">
            <PageBreadcrumb className="mb-6" />
            <p className="exhibitions-brand">JU FAIR GLOBAL</p>
            <h1>{copy("Upcoming Exhibitions", "即将举办的展会")}</h1>
            <p className="exhibitions-tagline">
              {copy("Discover. Connect. Exhibit. Grow.", "发现 · 连接 · 参展 · 成长")}
            </p>
            <p className="exhibitions-intro">
              {copy(
                "Explore upcoming international exhibitions and discover new opportunities to exhibit, network, speak and grow your business with JU FAIR GLOBAL.",
                "与 JU FAIR GLOBAL 一起探索即将举办的国际展会，发现参展、交流、分享和业务增长的新机遇。",
              )}
            </p>
            <div className="exhibitions-benefits">
              {[
                {
                  icon: Diamond,
                  text: copy("Become an Exhibitor", "成为参展商"),
                  intent: "Exhibit" as const,
                },
                {
                  icon: Users,
                  text: copy("Become a Buyer", "成为买家"),
                  intent: "Visit as a buyer" as const,
                },
                {
                  icon: Globe2,
                  text: copy("Become a Speaker", "成为演讲嘉宾"),
                  intent: "Speak" as const,
                },
              ].map(({ icon: Icon, text, intent }) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => openEnquiry({ intent })}
                  aria-haspopup="dialog"
                >
                  <span>
                    <Icon size={25} strokeWidth={1.6} />
                  </span>
                  <strong>{text}</strong>
                </button>
              ))}
            </div>
            <a className="btn-primary exhibitions-pill" href="#featured-exhibitions">
              {copy("Explore Exhibitions", "探索展会")}
              <ArrowRight size={19} />
            </a>
            <button
              type="button"
              className="exhibitions-hero-enquire"
              onClick={() => openEnquiry({})}
              aria-haspopup="dialog"
            >
              {copy("Enquire Now", "立即咨询")} <ArrowRight size={19} />
            </button>
          </div>
        </section>

        <div className="container-x exhibitions-gateway">
          <span />
          <p>
            <CalendarDays size={23} />
            {copy("Your Gateway to Global Exhibition Opportunities.", "开启全球展会机遇之门。")}
          </p>
          <span />
        </div>

        <section
          className="container-x exhibitions-featured"
          id="featured-exhibitions"
          aria-labelledby="featured-title"
        >
          <div className="exhibitions-section-heading">
            <div>
              <h2 id="featured-title">
                {copy(
                  "JU FAIR GLOBAL | Partner Exhibitions 2027",
                  "JU FAIR GLOBAL | 2027 合作展会",
                )}
              </h2>
              <p>
                {copy(
                  "Six selected exhibitions for international exhibitors, buyers and industry professionals.",
                  "六场精选展会，面向国际参展商、买家及行业专业人士。",
                )}
              </p>
            </div>
            <ExhibitionContact className="exhibitions-heading-contact" />
          </div>
          <div className="exhibitions-toolbar">
            <div className="exhibitions-filters">
              <label>
                {copy("Industry:", "行业：")}
                <span>
                  <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                    <option value="all">{copy("All Industries", "所有行业")}</option>
                    {industries.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
              <label>
                {copy("Time:", "时间：")}
                <span>
                  <select value={time} onChange={(e) => setTime(e.target.value)}>
                    <option value="upcoming">{copy("Upcoming", "即将举办")}</option>
                    <option value="past">{copy("Past", "往届")}</option>
                    <option value="all">{copy("All Dates", "所有日期")}</option>
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
            </div>
            <button
              className="exhibitions-text-link"
              onClick={() => {
                setIndustry("all");
                setTime("all");
              }}
            >
              {copy("View All Exhibitions", "查看所有展会")}
              <ArrowRight size={16} />
            </button>
          </div>
          <p className="sr-only" role="status">
            {copy(`${filtered.length} exhibitions shown`, `显示 ${filtered.length} 个展会`)}
          </p>
          <div className="exhibitions-grid">
            {filtered.map((event) => (
              <article key={event.id} className="exhibition-card">
                <div className={`exhibition-cover exhibition-cover-${event.id}`}>
                  <OptimizedImage
                    deferUntilVisible
                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 92vw"
                    src={event.image}
                    alt=""
                    loading="lazy"
                    width={600}
                    height={300}
                  />
                  <span className="exhibition-status">
                    {event.end === null
                      ? copy("Dates to be confirmed", "日期待确认")
                      : event.end >= today
                        ? copy("Upcoming", "即将举办")
                        : copy("Past", "已结束")}
                  </span>
                  <div className="exhibition-cover-title">
                    <strong>{event.banner}</strong>
                    {event.subtitle && <small>{event.subtitle}</small>}
                  </div>
                </div>
                <div className="exhibition-body">
                  <h3>{event.title[l]}</h3>
                  <div className="exhibition-meta">
                    <span>
                      <CalendarDays size={16} />
                      {event.date[l]}
                    </span>
                    <span>
                      <MapPin size={16} />
                      <span>
                        {event.venue?.[l] ?? event.city[l]}
                        {event.venue && <small className="exhibition-city">{event.city[l]}</small>}
                      </span>
                    </span>
                  </div>
                  <ul className="exhibition-tags">
                    {event.tags[l].slice(0, 3).map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <p className="exhibition-description">{event.description[l]}</p>
                  <div className="exhibition-actions">
                    <LocalizedLink
                      to={event.path}
                      hash={expoHash(event.id)}
                      className="exhibitions-text-link"
                      aria-label={copy(
                        `View details for ${event.title[l]}`,
                        `查看${event.title[l]}详情`,
                      )}
                    >
                      {copy("View Details", "查看详情")}
                      <ArrowRight size={16} />
                    </LocalizedLink>
                    <button
                      type="button"
                      className="btn-primary exhibition-enquire"
                      onClick={() => openEnquiry({ expoId: event.id })}
                      aria-haspopup="dialog"
                      aria-label={copy(`Enquire about ${event.title[l]}`, `咨询${event.title[l]}`)}
                    >
                      {copy("Enquire Now", "立即咨询")}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="exhibitions-empty">
              <CalendarDays size={32} />
              <h3>{copy("No exhibitions match these filters", "暂无符合筛选条件的展会")}</h3>
              <p>
                {copy(
                  "Try another industry or view all exhibition dates.",
                  "请选择其他行业或查看所有日期。",
                )}
              </p>
              <button
                className="btn-primary"
                onClick={() => {
                  setIndustry("all");
                  setTime("all");
                }}
              >
                {copy("Reset filters", "重置筛选")}
              </button>
            </div>
          )}
        </section>

        <section className="container-x exhibitions-support" aria-labelledby="support-title">
          <div className="exhibitions-support-inner">
            <div className="exhibitions-support-heading">
              <h2 id="support-title">
                {copy("How JU Fair Global supports you", "JU FAIR GLOBAL 如何支持您")}
              </h2>
              <p>{copy("Professional. Reliable. Global.", "专业 · 可靠 · 全球化")}</p>
            </div>
            {services.map(({ icon: Icon, text }) => (
              <LocalizedLink key={text} to="/services" className="exhibitions-service">
                <Icon size={38} strokeWidth={1.4} />
                <span>{text}</span>
              </LocalizedLink>
            ))}
          </div>
        </section>
        <section className="exhibitions-contact">
          <OptimizedImage
            deferUntilVisible
            src="/hero.webp"
            alt=""
            aria-hidden="true"
            className="exhibitions-contact-image"
            sizes="max(100vw, 1000px)"
          />
          <div className="exhibitions-contact-shade" aria-hidden="true" />
          <div className="container-x">
            <h2>
              {copy("Let’s Explore New Business Opportunities Together", "携手探索新的商业机遇")}
            </h2>
            <p>
              {copy(
                "Contact JU FAIR GLOBAL today for personalized support and professional consulting.",
                "立即联系 JU FAIR GLOBAL，获取个性化支持与专业咨询。",
              )}
            </p>
            <LocalizedLink to="/contact" className="btn-primary exhibitions-pill">
              {copy("Contact Us", "联系我们")}
              <ArrowRight size={18} />
            </LocalizedLink>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
