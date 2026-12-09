import { OptimizedImage } from "@/components/media/OptimizedImage";
import { imageManifest } from "@/lib/content/image-manifest";

import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { TrustResultsSection } from "@/components/sections/TrustResultsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
import { HomeServicesHero } from "@/components/sections/HomeServicesHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { RevealGroup, RevealItem } from "@/components/motion/RevealGroup";
import { Tilt } from "@/components/motion/Tilt";
import { MagneticArea } from "@/components/motion/MagneticArea";
import { useLanguage } from "@/hooks/useLanguage";
import { useParallaxPointer } from "@/hooks/useParallaxPointer";
import { t } from "@/translations";


import {
  Handshake,
  Building2,
  LineChart,
  ArrowRight,
  Award,
} from "lucide-react";

const serviceIcons = [Handshake, Building2, LineChart];

export function Home() {
  const heroRef = useParallaxPointer<HTMLElement>();
  const { lang } = useLanguage();
  const tx = t(lang).home;

  return (
    <SiteLayout className="home-page">
      {/* ─── HERO ───
          Three stacked planes that drift at different rates as the pointer
          moves, driven by the --px/--py variables useParallaxPointer writes on
          this section. The photograph counter-moves, the gold bloom leads, and
          the content stays put — deliberately, because the glass panel and the
          badge use backdrop-filter, which is fragile inside a transformed
          ancestor. Touch devices and reduced-motion visitors never get the
          variables at all, so every layer sits at its var() fallback of 0. */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-primary"
      >
        {/* Plane 1 — photograph. Over-scaled so the drift never exposes an edge. */}
        <OptimizedImage
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 ease-out-soft will-change-transform"
          src="/hero.webp"
          sources={[
            {
              media: "(max-width: 480px)",
              type: "image/avif",
              srcSet: imageManifest["/images/home-hero-mobile"].avif,
              sizes: "max(100vw, 100svh)",
            },
            {
              media: "(max-width: 480px)",
              type: "image/webp",
              srcSet: imageManifest["/images/home-hero-mobile"].webp,
              sizes: "max(100vw, 100svh)",
            },
          ]}
          alt=""
          sizes="(max-width: 1023px) 200svh, 108vw"
          loading="eager"
          fetchPriority="high"
          style={{
            transform:
              "translate3d(calc(var(--px, 0) * -12px), calc(var(--py, 0) * -8px), 0) scale(1.08)",
          }}
        />

        {/* Plane 2 — readability tint (static, so contrast never shifts). */}
        <div aria-hidden="true" className="absolute inset-0 bg-primary/50" />

        {/* Plane 3 — gold bloom, leads the pointer to sell the depth. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-transform duration-500 ease-out-soft will-change-transform"
          style={{
            backgroundImage:
              "radial-gradient(48rem 32rem at 72% 38%, rgba(245,166,35,0.18) 0, transparent 68%)",
            transform: "translate3d(calc(var(--px, 0) * 22px), calc(var(--py, 0) * 16px), 0)",
          }}
        />

        <div className="container-x relative grid lg:grid-cols-[55%_45%] gap-10 lg:gap-16 items-center pt-28 pb-16 sm:py-32 z-10">
          {/* LEFT: Content */}
          <div>
            <span
              className="hero-animate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-accent text-xs font-bold tracking-[0.2em] uppercase mb-8 backdrop-blur-sm border border-white/10"
              style={{ animationDelay: "0ms" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent motion-safe:animate-pulse" />
              {tx.hero.badge}
            </span>

            <h1
              className="hero-animate text-hero font-extrabold text-white max-w-xl drop-shadow-lg"
              style={{ animationDelay: "120ms" }}
            >
              {tx.hero.headline} <span className="text-accent">{tx.hero.headlineAccent}</span>
            </h1>

            <p
              className="hero-animate mt-6 text-lede text-white/80 max-w-md"
              style={{ animationDelay: "260ms" }}
            >
              {tx.hero.description}
            </p>

            <div
              className="hero-animate mt-10 flex flex-wrap gap-4"
              style={{ animationDelay: "380ms" }}
            >
              <MagneticArea>
                <LocalizedLink
                  to="/partner"
                  className="btn-primary shadow-[0_0_24px_rgba(245,166,35,0.4)] hover:shadow-[0_0_32px_rgba(245,166,35,0.6)]"
                >
                  {tx.hero.btnPartner} <ArrowRight size={16} className="ml-1" />
                </LocalizedLink>
              </MagneticArea>
              <LocalizedLink
                to="/services"
                className="btn-outline !border-white/40 !text-white hover:!bg-white/15 backdrop-blur-sm"
              >
                {tx.hero.btnExplore}
              </LocalizedLink>
            </div>

            {/* Stats */}
            <div
              className="hero-animate mt-10 grid grid-cols-3 gap-3 sm:gap-6"
              style={{ animationDelay: "500ms" }}
            >
              {tx.hero.stats.map((s) => (
                <div
                  key={s.label}
                  className="text-center py-3 px-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10"
                >
                  <div className="text-[20px] sm:text-[24px] font-extrabold text-white">
                    {s.value}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-accent uppercase tracking-wider font-bold mt-1">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom wave separator */}
        <div className="absolute bottom-0 inset-x-0 z-10">
          <svg
            viewBox="0 0 1440 60"
            fill="var(--color-surface)"
            preserveAspectRatio="none"
            className="w-full h-[60px] block"
          >
            <path d="M0,60 C360,0 1080,0 1440,60 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/* Services */}
      <section className="section-pad bg-surface" aria-labelledby="home-services-title">
        <div className="container-x">
          <ScrollReveal>
            <HomeServicesHero />
          </ScrollReveal>
        </div>
        <div className="container-x">
          <div className="mt-10">
            {/* Supporting Cards */}
            <RevealGroup className="grid md:grid-cols-3 gap-6">
              {tx.services.cards.map((s, i) => {
                const Icon = serviceIcons[i];
                return (
                  <RevealItem key={s.title} index={i} step={110}>
                    <Tilt className="group">
                      <div className="card-elevated flex h-full flex-col">
                        <div className="icon-chip mb-5">
                          <Icon size={24} />
                        </div>
                        <h3 className="text-[20px] font-semibold text-primary md:min-h-[1.6em]">
                          {s.title}
                        </h3>
                        <p className="mt-3 flex-1 text-[16px] text-muted-foreground leading-[1.6]">
                          {s.desc}
                        </p>
                        <LocalizedLink
                          to="/services"
                          className="mt-6 inline-flex items-center gap-1.5 text-accent-text text-[14px] font-semibold hover:gap-2.5 transition-all duration-200"
                        >
                          {s.title}
                          <ArrowRight size={14} />
                        </LocalizedLink>
                      </div>
                    </Tilt>
                  </RevealItem>
                );
              })}
            </RevealGroup>
          </div>
        </div>
      </section>

      <WhyChooseSection />

      <ProcessSection />

      <TrustResultsSection />

      {/* ─── PARTNER CTA ─── */}
      <section className="section-pad bg-surface">
        <div className="container-x">
          <ScrollReveal>
            <div className="home-partner-cta rounded-[24px] bg-primary text-primary-foreground p-8 sm:p-12 md:p-16 text-center shadow-[0_20px_60px_rgba(11,61,145,0.2)] relative overflow-hidden">
              <OptimizedImage
                src="/images/exhibitions-hero.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                sizes="max(100vw, 1000px)"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_60%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none bg-[#061b45]/70"
              />
              <div className="relative z-10">
                <Award className="mx-auto text-accent mb-6" size={48} />
                <h2 className="text-white text-section font-extrabold">{tx.cta.title}</h2>
                <p className="mt-6 text-white/80 max-w-2xl mx-auto text-lede">
                  {tx.cta.description}
                </p>
                <MagneticArea className="mt-10">
                  <LocalizedLink
                    to="/partner"
                    className="btn-primary inline-flex !h-14 !px-8 !text-[16px]"
                  >
                    {tx.cta.btn} <ArrowRight size={18} className="ml-1" />
                  </LocalizedLink>
                </MagneticArea>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </SiteLayout>
  );
}
