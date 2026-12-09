import { OptimizedImage } from "@/components/media/OptimizedImage";
import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import {
  Check,
  Copy,
  Facebook,
  Linkedin,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserRound,
} from "lucide-react";
import { EXHIBITION_CONTACT, useCopyWeChat } from "@/components/expo/exhibition-contact-data";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import { WhatsAppIcon, getWhatsAppLink } from "@/components/navigation/WhatsAppIcon";
import "@/styles/footer.css";

export function Footer() {
  const { lang } = useLanguage();
  const tx = t(lang).footer;

  // Each link is named after its platform. Eight links all labelled "social"
  // gave screen-reader users an unusable list of identical entries.
  const socials = [
    { icon: Facebook, href: "https://www.facebook.com/share/1BdSxmw4wg/", name: "Facebook" },
    {
      icon: Instagram,
      href: "https://www.instagram.com/jufair_global?igsh=cmhnNHV1Y3RtajZm",
      name: "Instagram",
    },
    {
      icon: Linkedin,
      href: "https://www.linkedin.com/company/ju-global-private-limited/",
      name: "LinkedIn",
    },
    { icon: WhatsAppIcon, href: getWhatsAppLink(), name: "WhatsApp" },
  ];

  return (
    <footer className="site-footer relative isolate overflow-hidden bg-primary text-primary-foreground">
      <OptimizedImage
        deferUntilVisible
        src="/hero.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-[480px] w-full object-cover object-center [mask-image:linear-gradient(to_bottom,transparent,black_35%)] md:h-full md:[mask-image:none]"
        sizes="max(100vw, 960px)"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#052b59]/60"
      />
      <div className="site-footer-main container-x py-14 grid gap-10 md:grid-cols-4">
        <div className="site-footer-brand">
          <div className="site-footer-logo mb-4">
            <OptimizedImage
              src="/logo_dark.png"
              alt="JU Fair Global"
              sizes="94px"
              width={93}
              height={64}
              loading="lazy"
              decoding="async"
              className="h-16 w-auto object-contain brightness-0 invert"
            />
          </div>
          <p className="site-footer-tagline text-sm text-white/80 leading-relaxed">{tx.tagline}</p>
          <div className="site-footer-socials flex gap-4 mt-7">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-accent grid place-items-center transition-all duration-200 hover:scale-110"
                aria-label={s.name}
              >
                <s.icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          {/* h3, not h4. Every page ends with an <h2> section before the
              footer, so <h4> here skipped a level and broke the outline. */}
          <h3 className="text-accent font-display font-semibold mb-4 text-sm uppercase tracking-wider">
            {tx.company}
          </h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <LocalizedLink to="/about" className="hover:text-accent transition-colors">
                {tx.links.about}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink to="/services" className="hover:text-accent transition-colors">
                {tx.links.services}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink
                to="/upcoming-exhibitions"
                className="hover:text-accent transition-colors"
              >
                {tx.links.upcomingExhibitions}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink to="/experience" className="hover:text-accent transition-colors">
                {tx.links.experience}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink to="/partner" className="hover:text-accent transition-colors">
                {tx.links.partner}
              </LocalizedLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-accent font-display font-semibold mb-4 text-sm uppercase tracking-wider">
            {tx.support}
          </h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <LocalizedLink to="/contact" className="hover:text-accent transition-colors">
                {tx.links.contact}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink
                to="/faqs"

                className="hover:text-accent transition-colors"
              >
                {tx.links.faqs}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink
                to="/privacy"

                className="hover:text-accent transition-colors"
              >
                {tx.links.privacy}
              </LocalizedLink>
            </li>
            <li>
              <LocalizedLink
                to="/terms"

                className="hover:text-accent transition-colors"
              >
                {tx.links.terms}
              </LocalizedLink>
            </li>
          </ul>
        </div>

        <div className="site-footer-contact">
          <h3 className="text-accent font-display font-semibold mb-4 text-sm uppercase tracking-wider">
            {tx.contactInfo}
          </h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex gap-2">
              <MapPin size={16} className="shrink-0 mt-0.5 text-accent" /> {tx.address}
            </li>
            <li className="flex gap-2">
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-accent transition-colors cursor-pointer group"
                title="Chat with us on WhatsApp"
              >
                <WhatsAppIcon
                  size={16}
                  className="shrink-0 text-accent group-hover:scale-110 transition-transform"
                />
                <span>{tx.phone}</span>
              </a>
            </li>
            <li className="flex gap-2">
              <Mail size={16} className="shrink-0 mt-0.5 text-accent" /> {tx.email}
            </li>
          </ul>
          <FooterExhibitionContact cn={lang === "cn"} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="site-footer-bottom container-x py-5 text-xs text-white/60 flex flex-col md:flex-row justify-between gap-2">
          <span>
            © {new Date().getFullYear()} {tx.copyright}
          </span>
          <span>{tx.crafted}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterExhibitionContact({ cn }: { cn: boolean }) {
  const { copied, copy } = useCopyWeChat();

  return (
    <address className="site-footer-enquiries mt-6 border-t border-white/10 pt-5 text-sm not-italic text-white/80">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/60">
        {cn ? "展会咨询" : "Exhibition enquiries"}
      </p>
      <ul className="space-y-3">
        <li className="flex gap-2">
          <UserRound size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
          <span className="font-semibold text-white">{EXHIBITION_CONTACT.name}</span>
        </li>
        <li>
          <button
            type="button"
            onClick={copy}
            className="group inline-flex cursor-pointer items-center gap-2 text-left transition-colors hover:text-accent"
          >
            <MessageCircle size={16} aria-hidden="true" className="shrink-0 text-accent" />
            <span>
              {cn ? "微信：" : "WeChat: "}
              {EXHIBITION_CONTACT.wechat}
            </span>
            {copied ? (
              <Check size={14} aria-hidden="true" className="shrink-0" />
            ) : (
              <Copy size={14} aria-hidden="true" className="shrink-0 opacity-60" />
            )}
            <span className="sr-only">{cn ? "（复制）" : "(copy)"}</span>
          </button>
          <span role="status" className="sr-only">
            {copied ? (cn ? "已复制" : "Copied") : ""}
          </span>
        </li>
        <li>
          <a
            href={EXHIBITION_CONTACT.phoneHref}
            className="inline-flex items-center gap-2 transition-colors hover:text-accent"
          >
            <Phone size={16} aria-hidden="true" className="shrink-0 text-accent" />
            <span>{EXHIBITION_CONTACT.phone}</span>
          </a>
        </li>
      </ul>
    </address>
  );
}
