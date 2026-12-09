import { useId, useState, type KeyboardEvent } from "react";
import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, Globe2, Handshake, MapPin, Megaphone, Search, Users, X } from "lucide-react";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { GLOBAL_HUBS, HQ_HUB, type HubMarker } from "@/lib/content/hubs";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/about-network.css";

const statIcons = [Users, Globe2, CalendarDays];
const modelIcons = [Search, Users, Handshake, Megaphone, ChartNoAxesColumnIncreasing];
const point = (hub: HubMarker) => ({ x: ((hub.location[1] + 180) / 360) * 1000, y: ((85 - hub.location[0]) / 140) * 390 });

export function NetworkSections() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const tx = copy.globalNetwork;
  const [selectedHub, setSelectedHub] = useState<HubMarker | null>(null);
  const titleId = useId();
  const hubPoint = point(HQ_HUB);
  const stats = [tx.stats[1], tx.stats[0], tx.stats[2]];
  // Escape clears the hub only while focus is inside this section, and marks the
  // key handled so the header's window-level listener leaves the menu alone.
  const clearOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !selectedHub || event.defaultPrevented) return;
    event.preventDefault();
    setSelectedHub(null);
  };
  const toggleHub = (hub: HubMarker) => setSelectedHub((current) => current?.id === hub.id ? null : hub);

  return (
    <div id="global-network" className="about-network-root" onKeyDown={clearOnEscape}>
      <section className="about-network-section" aria-labelledby={titleId}>
        <div className="about-container">
          <div className="about-network-heading">
            <div><h2 id={titleId}>{tx.hero.title}</h2><span aria-hidden="true" /></div>
            <p>{tx.coverage.description}</p>
          </div>
          <div className="about-network-grid">
            <div className="about-network-map-column">
              <div className="about-network-map" role="group" aria-label={tx.coverage.title}>
                <OptimizedImage src="/images/about-world-map.svg" alt="" aria-hidden="true" width={1000} height={400} loading="lazy" className="about-network-map-land" />
                <svg className="about-network-map-arcs" viewBox="0 0 1000 400" aria-hidden="true">
                  {GLOBAL_HUBS.filter((hub) => !hub.isHQ).map((hub) => {
                    const target = point(hub);
                    const distance = Math.abs(hubPoint.x - target.x);
                    return <path key={hub.id} d={`M${hubPoint.x},${hubPoint.y} Q${(hubPoint.x + target.x) / 2},${Math.min(hubPoint.y, target.y) - Math.min(100, distance * 0.25)} ${target.x},${target.y}`} className={selectedHub?.id === hub.id ? "is-active" : ""} />;
                  })}
                </svg>
                {GLOBAL_HUBS.map((hub) => {
                  const position = point(hub);
                  return (
                    <button
                      key={hub.id}
                      data-hub-id={hub.id}
                      type="button"
                      className={`about-map-marker${hub.isHQ ? " is-hq" : ""}${selectedHub?.id === hub.id ? " is-selected" : ""}`}
                      style={{ left: `${position.x / 10}%`, top: `${position.y / 4}%` }}
                      onClick={() => toggleHub(hub)}
                      aria-label={`${tx.map.selectHub}: ${tx.hubs[hub.id].label}`}
                      aria-pressed={selectedHub?.id === hub.id}
                      title={`${tx.hubs[hub.id].label}: ${tx.hubs[hub.id].buyers}`}
                    >
                      <MapPin size={27} strokeWidth={1.5} aria-hidden="true" />
                      <span>{hub.isHQ ? tx.map.hq : tx.hubs[hub.id].region}</span>
                    </button>
                  );
                })}
              </div>
              <div className="about-map-hubs" role="group" aria-label={tx.map.allHubs}>
                <button type="button" aria-pressed={!selectedHub} onClick={() => setSelectedHub(null)}>{tx.map.allHubs}</button>
                {GLOBAL_HUBS.map((hub) => <button key={hub.id} type="button" aria-pressed={selectedHub?.id === hub.id} onClick={() => toggleHub(hub)}>{hub.isHQ ? tx.map.hq : tx.hubs[hub.id].region}</button>)}
              </div>
              <div role="status" aria-live="polite">{selectedHub && <div className="about-map-selection"><div><strong>{tx.hubs[selectedHub.id].label}</strong><span>{tx.hubs[selectedHub.id].buyers}</span></div><button type="button" onClick={() => setSelectedHub(null)} aria-label={tx.map.clearSelection}><X size={18} aria-hidden="true" /></button></div>}</div>
              <ul className="about-network-stats">
                {stats.map((stat, index) => { const Icon = statIcons[index]; return <li key={stat.d}><span><Icon size={27} strokeWidth={1.6} aria-hidden="true" /></span><div><strong>{stat.t}</strong><p>{stat.d}</p></div></li>; })}
              </ul>
            </div>
            <aside className="about-active-regions" aria-labelledby="about-active-regions-title">
              <h3 id="about-active-regions-title"><Globe2 size={28} strokeWidth={1.6} aria-hidden="true" />{tx.activeRegions}</h3>
              {Object.entries(tx.regions).map(([region, countries]) => <div className="about-region" key={region}><MapPin size={17} aria-hidden="true" /><div><h4>{region}</h4><ul>{(countries as readonly string[]).map((country) => <li key={country}>{country}</li>)}</ul></div></div>)}
            </aside>
          </div>
        </div>
      </section>
      <section className="about-network-model" aria-labelledby="about-network-model-title">
        <div className="about-container">
          <div className="about-network-model-heading"><p>{tx.model.eyebrow}</p><h2 id="about-network-model-title">{tx.model.title}</h2><span>{tx.model.description}</span></div>
          <ol className="about-model-flow">
            {tx.model.steps.map((step, index) => {
              // Split on the first separator only so any later colon (ASCII or full-width) is kept as written.
              const match = /[:\uFF1A]\s*/.exec(step);
              const title = match ? step.slice(0, match.index) : step;
              const detail = match ? step.slice(match.index + match[0].length) : "";
              const Icon = modelIcons[index];
              return <li key={step}><div className="about-model-circle"><Icon size={31} strokeWidth={1.6} aria-hidden="true" /><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3></div><p>{detail}</p>{index < tx.model.steps.length - 1 && <ArrowRight className="about-model-arrow" size={23} strokeWidth={1.5} aria-hidden="true" />}</li>;
            })}
          </ol>
          <div className="about-network-cta">
            <div className="about-network-cta-media" aria-hidden="true">
              <OptimizedImage src="/Expo/expo2.jpeg" alt="" width={1280} height={853} loading="lazy" sizes="100vw" className="about-network-cta-image" />
            </div>
            <div><h2>{lang === "cn" ? "\u643A\u624B\u8FDE\u63A5\u5168\u7403\u5E02\u573A" : "Let's Connect Global Markets"}</h2><p>{tx.hero.subtitle}</p></div>
            <LocalizedLink to="/partner" className="about-network-partner-link">{copy.nav.becomePartner}<ArrowRight size={17} aria-hidden="true" /></LocalizedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
