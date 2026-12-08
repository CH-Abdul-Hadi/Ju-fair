/**
 * ContactMap.tsx — Map Component with Dynamic Provider Selection
 *
 * Conditional Map Fallback Logic:
 * 1. Checks if the AMap (高德地图) API key (`VITE_AMAP_KEY`) is available in environment configuration.
 * 2. If AMap key is present and valid, renders AMap iframe embed for China & global performance.
 * 3. If AMap key is missing or not configured, seamlessly falls back to Google Maps embed iframe.
 */

import { useEffect, useId, useRef, useState } from "react";

interface ContactMapProps {
  latitude?: number;
  longitude?: number;
  locationName?: string;
  zoom?: number;
  className?: string;
  /** Accessible name for the iframe, supplied translated by the caller. */
  title?: string;
}

export function ContactMap({
  latitude = 30.99778,
  longitude = 121.30178,
  locationName = "JU Fair Global",
  zoom = 15,
  className = "w-full h-80 rounded-[12px] border-0",
  title,
}: ContactMapProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const mapId = useId();

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(iframe);
    return () => observer.disconnect();
  }, []);

  // 1. Detect whether AMap API key is present and non-empty
  const amapKey = import.meta.env.VITE_AMAP_KEY;
  const hasAmapKey = Boolean(
    amapKey &&
    typeof amapKey === "string" &&
    amapKey.trim() !== "" &&
    amapKey !== "your_amap_js_api_key_here",
  );

  // 2. Determine Map Embed URL based on availability of AMap key
  let mapSrc: string;
  let providerName: string;

  if (hasAmapKey) {
    // ── Primary: AMap (高德地图) ──
    // Retains full existing AMap marker functionality
    mapSrc = `https://uri.amap.com/marker?position=${longitude},${latitude}&name=${encodeURIComponent(
      locationName,
    )}&coordinate=gaode&zoom=${zoom}&key=${amapKey}`;
    providerName = "AMap (高德地图)";
  } else {
    // ── Fallback: Google Maps ──
    // Uses Google Maps embed API or iframe fallback when AMap key is unavailable
    const googleKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    if (googleKey && typeof googleKey === "string" && googleKey.trim() !== "") {
      mapSrc = `https://www.google.com/maps/embed/v1/place?key=${googleKey}&q=${latitude},${longitude}&zoom=${zoom}`;
    } else {
      mapSrc = `https://maps.google.com/maps?q=${latitude},${longitude}&hl=en&z=${zoom}&output=embed`;
    }
    providerName = "Google Maps";
  }

  return (
    <>
      <iframe
        ref={iframeRef}
        data-deferred-map={mapId}
        title={title ?? `Office location on ${providerName}`}
        src={nearViewport ? mapSrc : undefined}
        width={600}
        height={320}
        className={className}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <noscript>
        <style>{`iframe[data-deferred-map="${mapId}"] { display: none; }`}</style>
        <iframe
          title={title ?? `Office location on ${providerName}`}
          src={mapSrc}
          width={600}
          height={320}
          className={className}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </noscript>
    </>
  );
}
