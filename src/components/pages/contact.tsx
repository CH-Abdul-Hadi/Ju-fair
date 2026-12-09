import { LocalizedLink } from "@/components/navigation/LocalizedLink";
import { useState } from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { useLanguage } from "@/hooks/useLanguage";
import { t } from "@/translations";
import {
  Mail,
  MapPin,
  Send,
  Facebook,
  Linkedin,
  Instagram,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  Check,
} from "lucide-react";
import { WhatsAppIcon, getWhatsAppLink } from "@/components/navigation/WhatsAppIcon";
import { EXHIBITION_CONTACT, useCopyWeChat } from "@/components/expo/exhibition-contact-data";
import { ContactMap } from "@/components/media/ContactMap";
import "@/styles/contact.css";

const MESSAGE_MAX = 1200;
const mapLink = "https://www.google.com/maps/search/?api=1&query=30.99778%2C121.30178";

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const { lang } = useLanguage();
  const tx = t(lang).contact;
  const cn = lang === "cn";
  const { copied, copy } = useCopyWeChat();
  const channels = [
    {
      icon: Mail,
      title: tx.sidebar.emailSupport,
      value: tx.sidebar.emailValue,
      href: `mailto:${tx.sidebar.emailValue}`,
    },
    {
      icon: WhatsAppIcon,
      title: tx.sidebar.phone,
      value: tx.sidebar.phoneValue,
      href: getWhatsAppLink(),
    },
    { icon: MapPin, title: tx.sidebar.hq, value: tx.sidebar.address, href: mapLink },
  ];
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
    <SiteLayout className="contact-page">
      <section className="contact-hero" aria-labelledby="contact-title">
        <OptimizedImage
          src="/images/contact-shanghai-hero.webp"
          srcSet="/images/contact-shanghai-hero-960.webp 960w, /images/contact-shanghai-hero.webp 1920w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          width={1920}
          height={640}
          loading="eager"
          fetchPriority="high"
          className="contact-hero-image"
        />
        <div className="contact-hero-wash" aria-hidden="true" />
        <div className="contact-container contact-hero-inner">
          <PageBreadcrumb className="contact-breadcrumb" />
          <p className="contact-eyebrow">
            {tx.hero.eyebrow}
            <span aria-hidden="true" />
          </p>
          <h1 id="contact-title">
            {cn ? (
              <>
                共建全球
                <br />
                <span>商业连接</span>
              </>
            ) : (
              <>
                Let’s Build Global
                <br />
                <span>Connections</span>
              </>
            )}
          </h1>
          <p className="contact-hero-description">{tx.hero.subtitle}</p>
        </div>
      </section>

      <section
        className="contact-content"
        aria-label={cn ? "联系方式与留言表单" : "Contact options and enquiry form"}
      >
        <div className="contact-container">
          <div className="contact-channel-grid">
            {channels.map((channel) => (
              <a
                key={channel.title}
                href={channel.href}
                target={channel.href.startsWith("https") ? "_blank" : undefined}
                rel={channel.href.startsWith("https") ? "noreferrer" : undefined}
                className="contact-channel"
              >
                <span className="contact-channel-icon">
                  <channel.icon size={32} aria-hidden="true" />
                </span>
                <span className="contact-channel-copy">
                  <strong>{channel.title}</strong>
                  <span>{channel.value}</span>
                </span>
                <span className="contact-channel-arrow">
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
          <div className="contact-main-grid">
            <div id="contact-form" className="contact-form-panel">
              {sent ? (
                <div className="contact-success" role="status">
                  <span className="contact-success-check">
                    <Check size={38} aria-hidden="true" />
                  </span>
                  <h2>{tx.form.success.title}</h2>
                  <p>{tx.form.success.desc}</p>
                  <div>
                    <LocalizedLink to="/services" className="btn-outline">
                      {tx.form.success.btnServices}
                    </LocalizedLink>
                    <LocalizedLink to="/" className="btn-primary">
                      {tx.form.success.btnHome}
                    </LocalizedLink>
                  </div>
                </div>
              ) : (
                <ContactForm tx={tx} onSuccess={() => setSent(true)} />
              )}
            </div>
            <aside className="contact-info-panel" aria-labelledby="contact-info-title">
              <OptimizedImage
                src="/hero.webp"
                alt=""
                aria-hidden="true"
                width={1774}
                height={887}
                loading="lazy"
                className="contact-info-world"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
              <h2 id="contact-info-title">{tx.sidebar.contactInfo}</h2>
              <ul className="contact-info-list">
                {[channels[2], channels[1], channels[0]].map((channel) => (
                  <li key={channel.title}>
                    <a
                      href={channel.href}
                      target={channel.href.startsWith("https") ? "_blank" : undefined}
                      rel={channel.href.startsWith("https") ? "noreferrer" : undefined}
                    >
                      <span className="contact-info-icon">
                        <channel.icon size={27} aria-hidden="true" />
                      </span>
                      <span>
                        <strong>{channel.title}</strong>
                        <span>{channel.value}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="contact-connect">
                <h2>{tx.sidebar.connectWith}</h2>
                <div className="contact-socials">
                  {socials.slice(0, 3).map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.name}
                    >
                      <s.icon size={25} aria-hidden="true" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={copy}
                    aria-label={
                      cn
                        ? `复制微信号 ${EXHIBITION_CONTACT.wechat}`
                        : `Copy WeChat ID ${EXHIBITION_CONTACT.wechat}`
                    }
                    title={`WeChat: ${EXHIBITION_CONTACT.wechat}`}
                  >
                    {copied ? (
                      <Check size={25} aria-hidden="true" />
                    ) : (
                      <MessageCircle size={25} aria-hidden="true" />
                    )}
                  </button>
                  <a
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                  >
                    <WhatsAppIcon size={25} />
                  </a>
                </div>
                <span className="contact-wechat-status" role="status">
                  {copied
                    ? (cn ? "微信号已复制：" : "WeChat ID copied: ") + EXHIBITION_CONTACT.wechat
                    : ""}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="contact-map-band" aria-label={tx.sidebar.mapTitle}>
        <ContactMap
          latitude={30.99778}
          longitude={121.30178}
          locationName="JU Fair Global"
          zoom={15}
          title={tx.sidebar.mapTitle}
          className="contact-map-frame"
        />
        <div className="contact-container contact-map-overlay">
          <div className="contact-map-card">
            <span className="contact-map-card-icon">
              <MapPin size={43} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div>
              <h2>
                <MapPin size={18} aria-hidden="true" />
                {tx.sidebar.hq}
              </h2>
              <p>{tx.sidebar.address}</p>
            </div>
            <a href={mapLink} target="_blank" rel="noreferrer" className="contact-map-link">
              {cn ? "查看地图" : "View on Map"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
function ContactForm({
  tx,
  onSuccess,
}: {
  tx: ReturnType<typeof t>["contact"];
  onSuccess: () => void;
}) {
  const { lang } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messageLength, setMessageLength] = useState(0);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const formData = new FormData(event.currentTarget);
    formData.append("access_key", import.meta.env.VITE_WEB3FORMS_KEY ?? "");
    formData.append("from_name", "JU Fair Global — Contact Form");
    formData.append("subject", "New Inquiry via JU Fair Website");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      if (json.success) onSuccess();
      else
        setError(
          json.message ??
            (lang === "cn" ? "提交失败，请重试。" : "Submission failed. Please try again."),
        );
    } catch {
      setError(
        lang === "cn"
          ? "网络错误，请检查网络连接后重试。"
          : "Network error — please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <>
      <h2>{tx.form.title}</h2>
      <p>{tx.form.subtitle}</p>
      <form onSubmit={handleSubmit} aria-busy={submitting}>
        <input
          type="checkbox"
          name="botcheck"
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
        />
        <Field label={tx.form.fields.name} name="name" required />
        <Field label={tx.form.fields.company} name="company" required />
        <Field label={tx.form.fields.country} name="country" required />
        <Field label={tx.form.fields.email} name="email" type="email" required />
        <Field label={tx.form.fields.phone} name="phone" type="tel" />
        <div>
          <label htmlFor="service">{tx.form.services.label}</label>
          <select id="service" name="service" className="field-input">
            {tx.form.services.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="contact-form-full">
          <div className="contact-message-label">
            <label htmlFor="message">
              {tx.form.fields.message}
              <span className="contact-required"> *</span>
            </label>
            <span
              id="contact-message-count"
              className={messageLength > MESSAGE_MAX * 0.9 ? "is-near-limit" : ""}
            >
              {messageLength} / {MESSAGE_MAX}
            </span>
          </div>
          <textarea
            id="message"
            name="message"
            required
            rows={4}
            maxLength={MESSAGE_MAX}
            aria-describedby="contact-message-count"
            className="field-input"
            placeholder={tx.form.fields.messagePlaceholder}
            onChange={(event) => setMessageLength(event.currentTarget.value.length)}
          />
        </div>
        {error && (
          <p role="alert" className="contact-form-error">
            {error}
          </p>
        )}
        <div className="contact-form-full">
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send size={18} aria-hidden="true" />
            {submitting ? tx.form.sending : tx.form.submit}
          </button>
        </div>
      </form>
    </>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  const { lang } = useLanguage();
  const placeholders: Record<string, string> =
    lang === "cn"
      ? {
          name: "您的姓名",
          company: "您的公司名称",
          country: "输入或选择国家",
          email: "您的电子邮箱",
          phone: "您的电话号码",
        }
      : {
          name: "Your full name",
          company: "Your company name",
          country: "Enter or select country",
          email: "Your email address",
          phone: "Your phone number",
        };
  const autocomplete: Record<string, string> = {
    name: "name",
    company: "organization",
    country: "country-name",
    email: "email",
    phone: "tel",
  };
  return (
    <div>
      <label htmlFor={name}>
        {label}
        {required && <span className="contact-required"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className="field-input"
        placeholder={placeholders[name]}
        autoComplete={autocomplete[name]}
        list={name === "country" ? "contact-countries" : undefined}
      />
      {name === "country" && (
        <datalist id="contact-countries">
          {[
            "China",
            "Pakistan",
            "India",
            "Bangladesh",
            "United Arab Emirates",
            "Saudi Arabia",
            "Germany",
            "Poland",
            "Hungary",
            "Czech Republic",
            "Canada",
            "United States",
            "United Kingdom",
          ].map((country) => (
            <option key={country} value={country} />
          ))}
        </datalist>
      )}
    </div>
  );
}
