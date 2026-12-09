import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import "@/styles/header.css";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const { lang, setLang } = useLanguage();
  const tx = t(lang).nav;
  const nav = [
    { to: "/", label: tx.home },
    { to: "/about", label: tx.about },
    { to: "/services", label: tx.services },
    { to: "/upcoming-exhibitions", label: tx.upcomingExhibitions },
    { to: "/experience", label: tx.experience },
    { to: "/contact", label: tx.contact },
  ] as const;

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled((was) => (was ? window.scrollY > 24 : window.scrollY > 48));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      // Skip an Escape a focused page widget already handled (React handlers
      // run before this window listener); otherwise consume it here.
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1200px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    closeOnDesktop();
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  const changeLanguage = (next: "en" | "cn") => {
    setOpen(false);
    setLang(next);
  };

  const partnerLink = (mobile = false) => (
    <LocalizedLink
      to="/partner"
      onClick={() => setOpen(false)}
      className={`site-nav-cta${mobile ? " site-nav-cta-mobile" : ""}`}
    >
      {tx.becomePartner}
      <ArrowUpRight size={16} aria-hidden="true" />
    </LocalizedLink>
  );

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
    >
      <div className="site-nav-bar">
        <LocalizedLink to="/" className="site-nav-brand" onClick={() => setOpen(false)}>
          {/* Both logos stay mounted so logo_dark.png is already loaded when the
              bar turns white on scroll; header.css shows one at a time. */}
          <OptimizedImage
            src="/logo_white.png"
            alt={scrolled ? "" : "JU Fair Global"}
            aria-hidden={scrolled || undefined}
            sizes="64px"
            width={64}
            height={40}
            loading="eager"
            fetchPriority="high"
            className="site-nav-logo site-nav-logo-light h-10 w-16 object-contain"
          />
          <OptimizedImage
            src="/logo_dark.png"
            alt={scrolled ? "JU Fair Global" : ""}
            aria-hidden={!scrolled || undefined}
            sizes="64px"
            width={64}
            height={40}
            loading="eager"
            fetchPriority="low"
            className="site-nav-logo site-nav-logo-dark h-10 w-16 object-contain"
          />
        </LocalizedLink>

        <nav className="site-nav-desktop" aria-label={tx.mainNav}>
          {nav.map((item) => (
            <LocalizedLink
              key={item.to}
              to={item.to}
              className="site-nav-link"
              activeProps={{ className: "is-active", "aria-current": "page" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </LocalizedLink>
          ))}
        </nav>

        <div className="site-nav-actions">
          <LanguageToggle lang={lang} setLang={changeLanguage} label={tx.languageSelector} />
          <div className="site-nav-partner">{partnerLink()}</div>
          <button
            ref={menuRef}
            type="button"
            className="site-nav-menu"
            onClick={() => setOpen((value) => !value)}
            aria-label={tx.menuToggle}
            aria-expanded={open}
            aria-controls={panelId}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div id={panelId} className="site-nav-panel" hidden={!open}>
        <nav aria-label={tx.mainNav}>
          {nav.map((item) => (
            <LocalizedLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="site-nav-mobile-link"
              activeProps={{ className: "is-active", "aria-current": "page" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </LocalizedLink>
          ))}
        </nav>
        {partnerLink(true)}
      </div>
    </header>
  );
}

function LanguageToggle({
  lang,
  setLang,
  label,
}: {
  lang: "en" | "cn";
  setLang: (lang: "en" | "cn") => void;
  label: string;
}) {
  return (
    <div className="site-nav-language" role="group" aria-label={label}>
      {(["en", "cn"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => setLang(value)}
          aria-pressed={lang === value}
          lang={value === "cn" ? "zh-CN" : "en"}
        >
          {value === "en" ? "EN" : "中文"}
        </button>
      ))}
    </div>
  );
}
