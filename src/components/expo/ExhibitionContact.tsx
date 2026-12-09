import { Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { EXHIBITION_CONTACT, useCopyWeChat } from "@/components/expo/exhibition-contact-data";

/**
 * Exhibition contact card.
 * - `light`: on light page backgrounds.
 * - `dark`: on the navy expo hero.
 */
export function ExhibitionContact({
  tone = "light",
  className = "",
  showEmail = false,
}: {
  tone?: "light" | "dark";
  className?: string;
  showEmail?: boolean;
}) {
  const { lang } = useLanguage();
  const cn = lang === "cn";
  const dark = tone === "dark";
  const { copied, copy } = useCopyWeChat();

  const surface = dark
    ? "border-white/20 bg-white/10 text-white backdrop-blur-sm"
    : "border-primary/10 bg-white text-primary shadow-[0_8px_24px_rgba(11,29,58,0.06)]";
  const muted = dark ? "text-white/70" : "text-slate-500";
  const chip = dark
    ? "border-white/20 bg-white/10 hover:bg-white/15"
    : "border-primary/10 bg-slate-50 hover:bg-primary/5";
  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <address
      aria-label={cn ? "展会联系信息" : "Exhibition contact information"}
      className={`flex flex-col gap-4 rounded-2xl border p-4 not-italic sm:p-5 ${surface} ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-ink"
        >
          {EXHIBITION_CONTACT.initials}
        </span>
        <div className="leading-tight">
          <p className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>
            {cn ? "展会咨询联系人" : "Exhibition enquiries"}
          </p>
          <p className="mt-1 text-base font-bold">{EXHIBITION_CONTACT.name}</p>
        </div>
      </div>

      <div className="exhibition-contact-actions grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={copy}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-left text-sm transition-colors ${chip} ${focus}`}
        >
          <MessageCircle size={16} aria-hidden="true" className="shrink-0 text-accent" />
          <span className={muted}>{cn ? "微信" : "WeChat"}</span>
          <span className="font-semibold">{EXHIBITION_CONTACT.wechat}</span>
          {copied ? (
            <Check size={15} aria-hidden="true" className="ml-auto shrink-0" />
          ) : (
            <Copy size={15} aria-hidden="true" className={`ml-auto shrink-0 ${muted}`} />
          )}
          <span className="sr-only">{cn ? "（复制）" : "(copy)"}</span>
        </button>
        {/* A plain live region, not role="status": this card sits inside the
            enquiry dialog, whose status role is reserved for the submission
            result that assistive tech and the QA scripts look for. */}
        <span aria-live="polite" className="sr-only">
          {copied ? (cn ? "已复制" : "Copied") : ""}
        </span>
        <a
          href={EXHIBITION_CONTACT.phoneHref}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm transition-colors ${chip} ${focus}`}
        >
          <Phone size={16} aria-hidden="true" className="shrink-0 text-accent" />
          <span className={muted}>{cn ? "电话" : "Phone"}</span>
          <span className="font-semibold whitespace-nowrap">{EXHIBITION_CONTACT.phone}</span>
        </a>
        {showEmail && (
          <a
            href={`mailto:${EXHIBITION_CONTACT.email}`}
            className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-colors sm:col-span-2 ${chip} ${focus}`}
          >
            <Mail size={16} aria-hidden="true" className="shrink-0 text-accent" />
            <span className="min-w-0 break-all font-semibold">{EXHIBITION_CONTACT.email}</span>
          </a>
        )}
      </div>
    </address>
  );
}
