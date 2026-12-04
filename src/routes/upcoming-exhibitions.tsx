import { createFileRoute } from "@tanstack/react-router";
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
import { SiteLayout } from "@/components/site/SiteLayout";
import { LocalizedLink } from "@/components/site/LocalizedLink";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getWhatsAppLink } from "@/components/site/WhatsAppIcon";
import { useLanguage } from "@/hooks/useLanguage";
import { seoHead } from "@/lib/seo";
import { redirectLegacyLang } from "@/lib/langRedirect";
import "@/styles/exhibitions.css";

export const Route = createFileRoute("/upcoming-exhibitions")({
  beforeLoad: ({ search }) => redirectLegacyLang("/upcoming-exhibitions", search),
  head: () => seoHead("/upcoming-exhibitions", "en"),
  component: UpcomingExhibitionsPage,
});

// Event information supplied in the client's design reference.
const events = [
  {
    id: "edrr",
    title: [
      "EDRR 2027 – International Emergency Disaster Reduction & Rescue Expo",
      "EDRR 2027 国际应急减灾与救援博览会",
    ],
    banner: "EDRR",
    subtitle: "International Emergency\nDisaster Reduction & Rescue Expo",
    date: ["11–13 May 2027", "2027年5月11–13日"],
    end: "2027-05-13",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "rescue",
    image: "/images/exhibitions-rescue.jpg",
    tags: [
      ["Emergency & Rescue", "Fire Safety", "Disaster Prevention"],
      ["应急救援", "消防安全", "灾害预防"],
    ],
    description: [
      "Discover business opportunities in emergency management and rescue technologies.",
      "探索应急管理与救援技术领域的商业机遇。",
    ],
  },
  {
    id: "data",
    title: ["GLOBAL DATA WEEK 2027", "2027 全球数据周"],
    banner: "GLOBAL\nDATA WEEK",
    subtitle: "",
    date: ["26–27 April 2027", "2027年4月26–27日"],
    end: "2027-04-27",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "technology",
    image: "/hero.webp",
    tags: [
      ["Big Data", "AI", "Digital Technology"],
      ["大数据", "人工智能", "数字技术"],
    ],
    description: [
      "Connect with the global data industry and explore the latest innovations.",
      "连接全球数据产业，探索前沿创新成果。",
    ],
  },
  {
    id: "agritech",
    title: ["AgriTech China 2027", "2027 中国农业科技展"],
    banner: "AgriTech\nChina 2027",
    subtitle: "",
    date: ["17–19 March 2027", "2027年3月17–19日"],
    end: "2027-03-19",
    city: ["Beijing, China", "中国 · 北京"],
    industry: "agriculture",
    image: "/images/exhibitions-agriculture.jpg",
    tags: [
      ["Agriculture", "Smart Farming", "Food Tech"],
      ["农业", "智慧农业", "食品科技"],
    ],
    description: [
      "Explore advanced agricultural technologies and build global partnerships.",
      "探索先进农业技术，建立全球合作伙伴关系。",
    ],
  },
];

export function UpcomingExhibitionsPage() {
  const { lang } = useLanguage();
  const cn = lang === "cn";
  const l = cn ? 1 : 0;
  const copy = (en: string, zh: string) => (cn ? zh : en);
  const [industry, setIndustry] = useState("all");
  const [time, setTime] = useState("upcoming");
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const filtered = events.filter(
    (event) =>
      (industry === "all" || industry === event.industry) &&
      (time === "all" || (time === "upcoming" ? event.end >= today : event.end < today)),
  );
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
  const enquiry = (title: string) =>
    getWhatsAppLink(
      copy(
        `Hello JU FAIR GLOBAL, I would like to enquire about ${title}. Please share participation details.`,
        `您好，我想咨询${title}。请提供参展详情。`,
      ),
    );

  return (
    <SiteLayout>
      <div className="exhibitions-page">
        <section className="exhibitions-hero">
          <img
            className="exhibitions-hero-image"
            src="/images/exhibitions-hero.jpg"
            alt=""
            fetchPriority="high"
          />
          <div className="exhibitions-hero-shade" />
          <div className="container-x exhibitions-hero-content">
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
                { icon: Diamond, text: copy("Exhibitor Opportunities", "参展机遇") },
                { icon: Users, text: copy("Business Networking", "商务交流") },
                { icon: Globe2, text: copy("Global Connections", "全球连接") },
              ].map(({ icon: Icon, text }) => (
                <div key={text}>
                  <span>
                    <Icon size={25} strokeWidth={1.6} />
                  </span>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <a className="btn-primary exhibitions-pill" href="#featured-exhibitions">
              {copy("Explore Exhibitions", "探索展会")}
              <ArrowRight size={19} />
            </a>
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
          <div className="exhibitions-toolbar">
            <h2 id="featured-title">{copy("Featured exhibitions", "精选展会")}</h2>
            <div className="exhibitions-filters">
              <label>
                {copy("Industry:", "行业：")}
                <span>
                  <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                    <option value="all">{copy("All Industries", "所有行业")}</option>
                    <option value="rescue">{copy("Emergency & Rescue", "应急救援")}</option>
                    <option value="technology">{copy("Digital Technology", "数字技术")}</option>
                    <option value="agriculture">{copy("Agriculture", "农业")}</option>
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
                  <img src={event.image} alt="" loading="lazy" width={600} height={300} />
                  <span className="exhibition-status">
                    {event.end >= today ? copy("Upcoming", "即将举办") : copy("Past", "已结束")}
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
                      {event.city[l]}
                    </span>
                  </div>
                  <ul className="exhibition-tags">
                    {event.tags[l].map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <p className="exhibition-description">{event.description[l]}</p>
                  <div className="exhibition-actions">
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          className="exhibitions-text-link"
                          aria-label={copy(
                            `View details for ${event.title[l]}`,
                            `查看${event.title[l]}详情`,
                          )}
                        >
                          {copy("View Details", "查看详情")}
                          <ArrowRight size={16} />
                        </button>
                      </DialogTrigger>
                      <DialogContent className="max-h-[85vh] overflow-y-auto w-[calc(100%-2rem)] rounded-xl">
                        <DialogTitle className="pr-5 text-primary leading-snug">
                          {event.title[l]}
                        </DialogTitle>
                        <DialogDescription>{event.description[l]}</DialogDescription>
                        <p className="flex items-center gap-2">
                          <CalendarDays size={18} />
                          {event.date[l]}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin size={18} />
                          {event.city[l]}
                        </p>
                        <p>
                          {copy(
                            "Contact our team for booth consultation, delegation support, business matching and participation information.",
                            "联系我们，获取展位咨询、代表团支持、商务配对与参展信息。",
                          )}
                        </p>
                        <a
                          className="btn-primary"
                          href={enquiry(event.title[l])}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {copy("Enquire on WhatsApp", "通过 WhatsApp 咨询")}
                        </a>
                      </DialogContent>
                    </Dialog>
                    <a
                      className="btn-primary exhibition-enquire"
                      href={enquiry(event.title[l])}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={copy(
                        `Enquire about ${event.title[l]} on WhatsApp`,
                        `通过 WhatsApp 咨询${event.title[l]}`,
                      )}
                    >
                      {copy("Enquire Now", "立即咨询")}
                      <ArrowRight size={16} />
                    </a>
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
