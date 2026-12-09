import { lazy, Suspense, useRef, useState } from "react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { EXHIBITION_ROUTES } from "@/lib/i18n/paths";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import {
  ArrowRight,
  Globe2,
  Handshake,
  Layers,
  TrendingUp,
  ShoppingBag,
  Shirt,
  Factory,
  Cross,
  Blocks,
  FlaskConical,
  Laptop,
  Cpu,
  Expand,
} from "lucide-react";
import "@/styles/experience.css";

const loadLightbox = () => import("@/components/media/Lightbox");
const Lightbox = lazy(() => loadLightbox().then((module) => ({ default: module.Lightbox })));
const prewarmLightbox = () => {
  void loadLightbox().catch(() => {});
};
const galleryFiles = [
  { src: "/Expo/expo4.jpeg", w: 1280, h: 853, caption: 3 },
  { src: "/Expo/expo2.jpeg", w: 1280, h: 853, caption: 1 },
  { src: "/Expo/expo1.jpeg", w: 1038, h: 692, caption: 0 },
  { src: "/Expo/expo3.jpeg", w: 1280, h: 853, caption: 2 },
  { src: "/images/partners/yiwu-2027.webp", w: 1200, h: 800, caption: 4 },
];
const industryIcons = [ShoppingBag, Shirt, Factory, Cross, Blocks, FlaskConical, Laptop, Cpu];
const partnerRows = [
  { index: 0, to: EXHIBITION_ROUTES[2], image: "/images/partners/yiwu-2027.webp" },
  { index: 1, to: EXHIBITION_ROUTES[0], image: "/Expo/expo4.jpeg" },
  { index: 3, to: EXHIBITION_ROUTES[1], image: "/images/partners/textile-2027.webp" },
];
const caseImages = ["/Expo/expo4.jpeg", "/images/partners/textile-2027.webp", "/Expo/expo3.jpeg"];

function ExperienceWaves() {
  return (
    <svg
      className="experience-waves"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M-50 ${190 - i * 4} C320 ${30 + i * 3}, 470 ${260 - i * 3}, 800 ${155 + i * 2} S1170 ${100 + i * 3}, 1500 ${10 + i * 5}`}
        />
      ))}
    </svg>
  );
}

function ExperienceGallery() {
  const { lang } = useLanguage();
  const tx = t(lang).experience.gallery;
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const photos = galleryFiles.map((file) => ({
    ...file,
    alt:
      tx.captions[file.caption] ??
      (lang === "cn"
        ? "买家与参展商在义乌展会上交流"
        : "Buyers and an exhibitor discussing products at Yiwu Fair"),
  }));
  return (
    <>
      <div className="experience-gallery-grid">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            className={`experience-gallery-photo experience-gallery-photo-${index + 1}`}
            aria-label={`${tx.lightbox.dialog} — ${photo.alt}`}
            onPointerEnter={prewarmLightbox}
            onFocus={prewarmLightbox}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setOpenPhoto(index);
            }}
          >
            <OptimizedImage
              src={photo.src}
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              sizes="(min-width: 768px) 30vw, 90vw"
              loading="lazy"
            />
            <span className="experience-gallery-expand">
              <Expand size={22} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      {openPhoto !== null && (
        <Suspense fallback={null}>
          <Lightbox
            photos={photos}
            index={openPhoto}
            onIndexChange={setOpenPhoto}
            labels={tx.lightbox}
            returnFocus={trigger.current}
          />
        </Suspense>
      )}
    </>
  );
}

export function ExperiencePage() {
  const { lang } = useLanguage();
  const tx = t(lang).experience;
  const cn = lang === "cn";
  const statIcons = [Globe2, Handshake, Layers, TrendingUp];
  return (
    <SiteLayout className="experience-page">
      <section className="experience-hero" aria-labelledby="experience-title">
        <ExperienceWaves />
        <div className="experience-container experience-hero-grid">
          <div className="experience-hero-copy">
            <PageBreadcrumb className="experience-breadcrumb" />
            <p className="experience-label">{tx.hero.eyebrow}</p>
            <h1 id="experience-title">
              {cn ? (
                <>
                  我们的经验
                  <br />
                  <span>连接全球展会</span>
                </>
              ) : (
                <>
                  Our Experience
                  <br />
                  in{" "}
                  <span>
                    Global
                    <br />
                    Exhibitions
                  </span>
                </>
              )}
            </h1>
            <div className="experience-rule" aria-hidden="true" />
            <p className="experience-hero-description">{tx.hero.subtitle}</p>
            <a href="#experience-results" className="experience-button">
              {cn ? "探索我们的经验" : "Explore Our Experience"}
              <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
          <div
            className="experience-collage"
            role="group"
            aria-label={cn ? "国际展会现场" : "Scenes from international exhibitions"}
          >
            <span className="experience-collage-outline" aria-hidden="true" />
            <div className="experience-collage-main">
              <OptimizedImage
                src="/Expo/expo1.jpeg"
                alt={tx.gallery.captions[0]}
                width={1038}
                height={692}
                sizes="(min-width: 768px) 45vw, 90vw"
                loading="eager"
                fetchPriority="high"
              />
            </div>
            <div className="experience-collage-meeting">
              <OptimizedImage
                src="/Expo/expo2.jpeg"
                alt={tx.gallery.captions[1]}
                width={1280}
                height={853}
                sizes="(min-width: 768px) 25vw, 45vw"
                loading="eager"
              />
            </div>
            <div className="experience-collage-floor">
              <OptimizedImage
                src="/Expo/expo4.jpeg"
                alt={tx.gallery.captions[3]}
                width={1280}
                height={853}
                sizes="(min-width: 768px) 25vw, 45vw"
                loading="eager"
              />
            </div>
          </div>
        </div>
        <svg
          className="experience-hero-curve"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 55C310 -10 550 8 840 19S1230 48 1440 30V60H0Z" />
        </svg>
      </section>

      <section
        id="experience-results"
        className="experience-section experience-results"
        aria-labelledby="experience-results-title"
      >
        <div className="experience-container experience-split">
          <div className="experience-section-heading">
            <p className="experience-label">{tx.results.eyebrow}</p>
            <h2 id="experience-results-title">{tx.results.title}</h2>
            <div className="experience-rule" />
          </div>
          <div className="experience-stat-grid">
            {tx.results.stats.map((stat, index) => {
              const Icon = statIcons[index];
              return (
                <div className={`experience-stat experience-stat-${index + 1}`} key={stat.label}>
                  {index === 0 && (
                    <OptimizedImage
                      src="/hero.webp"
                      alt=""
                      aria-hidden="true"
                      width={1774}
                      height={887}
                      loading="lazy"
                      className="experience-stat-world"
                      sizes="40vw"
                    />
                  )}
                  <Icon size={39} strokeWidth={1.5} aria-hidden="true" />
                  <strong>{stat.n}</strong>
                  <span>{stat.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="experience-section experience-partners"
        aria-labelledby="experience-partners-title"
      >
        <div className="experience-container experience-split">
          <div className="experience-section-heading">
            <p className="experience-label">{tx.exhibitions.eyebrow}</p>
            <h2 id="experience-partners-title">{tx.exhibitions.title}</h2>
            <div className="experience-rule" />
            <p>{tx.exhibitions.description}</p>
          </div>
          <div>
            <div className="experience-partner-rows">
              {partnerRows.map((row, index) => (
                <LocalizedLink to={row.to} className="experience-partner-row" key={row.to}>
                  <span className="experience-partner-number">0{index + 1}</span>
                  <h3>{tx.exhibitions.names[row.index]}</h3>
                  <span className="experience-arrow-circle">
                    <ArrowRight size={19} aria-hidden="true" />
                  </span>
                  <OptimizedImage
                    src={row.image}
                    alt=""
                    width={800}
                    height={400}
                    sizes="(min-width: 768px) 30vw, 45vw"
                    loading="lazy"
                  />
                </LocalizedLink>
              ))}
            </div>
            <p className="experience-other-exhibitions">
              {tx.exhibitions.names.filter((_, index) => ![0, 1, 3].includes(index)).join(" · ")}
            </p>
          </div>
        </div>
      </section>

      <section
        className="experience-section experience-cases"
        aria-labelledby="experience-cases-title"
      >
        <div className="experience-container">
          <div className="experience-case-heading">
            <div className="experience-section-heading">
              <p className="experience-label">{tx.caseStudies.eyebrow}</p>
              <h2 id="experience-cases-title">{tx.caseStudies.title}</h2>
              <div className="experience-rule" />
            </div>
            <p>
              {cn
                ? "来自全球展会与买家商贸配对项目的真实成果。"
                : "Real outcomes from our global exhibitions and buyer matchmaking programs."}
            </p>
          </div>
          <div className="experience-case-grid">
            {tx.caseStudies.items.map((item, index) => (
              <LocalizedLink
                to={EXHIBITION_ROUTES[index]}
                key={item.title}
                className={`experience-case experience-case-${index + 1}`}
              >
                <OptimizedImage
                  src={caseImages[index]}
                  alt=""
                  width={1280}
                  height={853}
                  sizes={
                    index === 0 ? "(min-width: 768px) 50vw, 95vw" : "(min-width: 768px) 20vw, 45vw"
                  }
                  loading="lazy"
                />
                <div className="experience-case-copy">
                  {index === 0 ? (
                    <>
                      <span className="experience-featured">
                        {cn ? "精选项目" : "Featured Project"}
                      </span>
                      <strong className="experience-case-stat">{item.stat}</strong>
                    </>
                  ) : (
                    <p className="experience-case-metric">
                      <strong>{item.stat}</strong> {item.label}
                    </p>
                  )}
                  <h3>{item.title}</h3>
                  <p className="experience-case-description">{item.desc}</p>
                  <span className="experience-arrow-circle">
                    <ArrowRight size={22} aria-hidden="true" />
                  </span>
                </div>
              </LocalizedLink>
            ))}
          </div>
        </div>
      </section>

      <section
        className="experience-section experience-industries"
        aria-labelledby="experience-industries-title"
      >
        <div className="experience-container experience-industry-layout">
          <div className="experience-section-heading">
            <p className="experience-label">{tx.industries.eyebrow}</p>
            <h2 id="experience-industries-title">{tx.industries.title}</h2>
            <div className="experience-rule" />
            <p>{tx.industries.description}</p>
          </div>
          <ul className="experience-industry-list">
            {[0, 1, 4, 5, 2, 3, 6, 7].map((index) => {
              const Icon = industryIcons[index];
              return (
                <li key={tx.industries.items[index]}>
                  <Icon size={33} strokeWidth={1.5} aria-hidden="true" />
                  <span>{tx.industries.items[index]}</span>
                </li>
              );
            })}
          </ul>
          <div className="experience-industry-photo">
            <OptimizedImage
              src="/Expo/expo1.jpeg"
              alt={tx.gallery.captions[0]}
              width={1038}
              height={692}
              sizes="(min-width: 768px) 30vw, 90vw"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section
        className="experience-section experience-gallery"
        aria-labelledby="experience-gallery-title"
      >
        <div className="experience-container experience-split">
          <div className="experience-section-heading">
            <p className="experience-label">{tx.gallery.eyebrow}</p>
            <h2 id="experience-gallery-title">{tx.gallery.title}</h2>
            <div className="experience-rule" />
            <p>{tx.gallery.description}</p>
          </div>
          <ExperienceGallery />
        </div>
      </section>

      <section className="experience-cta">
        <ExperienceWaves />
        <div className="experience-container experience-cta-inner">
          <h2>
            {cn ? (
              <>
                携手打造您的下一个
                <br />
                <span>成功故事。</span>
              </>
            ) : (
              <>
                Let’s Build Your Next
                <br />
                <span>Success Story.</span>
              </>
            )}
          </h2>
          <p>
            {cn
              ? "连接国际买家，为您的业务开启全新机遇。"
              : "Connect with international buyers and unlock new opportunities for your business."}
          </p>
          <LocalizedLink
            to="/contact"
            className="experience-cta-link"
            aria-label={cn ? "联系我们" : "Contact us to plan your next exhibition"}
          >
            <ArrowRight size={42} aria-hidden="true" />
          </LocalizedLink>
        </div>
      </section>
    </SiteLayout>
  );
}
