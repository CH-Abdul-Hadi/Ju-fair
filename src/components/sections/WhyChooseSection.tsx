import { ChartNoAxesColumnIncreasing, Globe2, Layers3, Users } from "lucide-react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/why-choose.css";

const photos = [
  { src: "/Expo/expo1.jpeg", alt: "International pavilion inauguration ceremony at a JU Fair Global trade event" },
  { src: "/Expo/expo4.jpeg", alt: "Visitors and exhibitors at an international trade show stand" },
  { src: "/Expo/expo2.jpeg", alt: "International delegates in conversation on the exhibition floor" },
  { src: "/images/business-deal.webp", alt: "Two business partners celebrating a closed trade agreement" },
];
const benefitIcons = [Globe2, Layers3, Users, ChartNoAxesColumnIncreasing];

export function WhyChooseSection() {
  const { lang } = useLanguage();
  const tx = t(lang).home.whyChoose;

  return (
    <section className="why-choose-section" aria-labelledby="why-choose-title">
      <OptimizedImage
        src="/images/why-choose-globe.webp"
        alt=""
        aria-hidden="true"
        width={1100}
        height={733}
        loading="lazy"
        className="why-choose-globe"
        sizes="(min-width: 768px) 60vw, 100vw"
      />
      <div className="why-choose-container">
        <div className="why-choose-heading">
          <p className="why-choose-eyebrow">{tx.eyebrow}</p>
          <h2 id="why-choose-title">
            {lang === "en" ? <>Why Choose JU Fair <span>Global</span></> : tx.title}
          </h2>
          <p className="why-choose-description">{tx.description}</p>
        </div>

        <div className="why-choose-photos">
          {photos.map((photo) => (
            <div className="why-choose-photo" key={photo.src}>
              <OptimizedImage
                src={photo.src}
                alt={photo.alt}
                width={600}
                height={384}
                loading="lazy"
                sizes="(min-width: 1024px) 28vw, (min-width: 600px) 48vw, 55vw"
              />
            </div>
          ))}
        </div>

        <ul className="why-choose-benefits">
          {tx.items.map((item, index) => {
            const Icon = benefitIcons[index];
            return (
              <li key={item.label}>
                <span className="why-choose-benefit-icon"><Icon size={32} strokeWidth={1.7} aria-hidden="true" /></span>
                <div>
                  <h3>{item.label}</h3>
                  <p>{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
