import { MessageSquare, Rocket, Search, Target } from "lucide-react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/process.css";

const stepIcons = [Search, Target, MessageSquare, Rocket];

export function ProcessSection() {
  const { lang } = useLanguage();
  const tx = t(lang).home.howItWorks;
  return (
    <section className="process-section" aria-labelledby="process-title">
      <OptimizedImage
        src="/images/why-choose-globe.webp"
        alt=""
        aria-hidden="true"
        width={1100}
        height={733}
        loading="lazy"
        className="process-globe"
        sizes="(min-width: 768px) 30vw, 70vw"
      />
      <svg className="process-top-wave" viewBox="0 0 500 180" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 160C100 10 210 130 440 0H370C170 100 80 0 0 125Z" fill="var(--accent)" opacity="0.1" />
        <path d="M0 122C120 20 260 100 470 0H410C230 80 100 0 0 95Z" fill="var(--primary)" opacity="0.04" />
      </svg>
      <div className="process-container">
        <div className="process-heading">
          <p className="process-eyebrow">{tx.eyebrow}</p>
          <h2 id="process-title">{lang === "en" ? <>How We <span>Deliver Results</span></> : tx.title}</h2>
          <p className="process-description">{tx.description}</p>
          <span className="process-heading-rule" aria-hidden="true" />
        </div>

        <div className="process-layout">
          <div className="process-photo-frame">
            <OptimizedImage
              src="/Expo/expo1.jpeg"
              alt="International delegates gathered at an exhibition pavilion"
              width={1038}
              height={692}
              sizes="(min-width: 1024px) 44vw, 94vw"
              loading="lazy"
              className="process-photo"
            />
          </div>
          <ol className="process-steps">
            {tx.steps.map((step, index) => {
              const Icon = stepIcons[index];
              const dark = index === 0 || index === 3;
              return (
                <li key={step.title} className={`process-card${dark ? " is-dark" : ""}`}>
                  <span className="process-step-icon"><Icon size={36} strokeWidth={1.8} aria-hidden="true" /></span>
                  <div className="process-step-copy">
                    <div className="process-step-heading">
                      <p className="process-step-label">{tx.stepLabel} {String(index + 1).padStart(2, "0")}</p>
                      <h3>{step.title}</h3>
                    </div>
                    <p className="process-step-description">{step.desc}</p>
                  </div>
                  {dark && (
                    <svg className="process-card-wave" viewBox="0 0 180 110" fill="none" aria-hidden="true">
                      <path d="M0 110C90 110 115 70 180 20" stroke="var(--accent)" strokeOpacity="0.15" strokeWidth="8" />
                      <path d="M10 110C90 104 124 75 180 28" stroke="var(--accent)" strokeOpacity="0.4" />
                      <path d="M35 110C110 102 130 72 180 40" stroke="var(--accent)" strokeOpacity="0.25" />
                      <path d="M65 110C130 100 147 78 180 55" stroke="var(--accent)" strokeOpacity="0.15" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
