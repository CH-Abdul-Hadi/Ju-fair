import * as Dialog from "@radix-ui/react-dialog";
import { Check, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { upcomingExpos } from "@/lib/content/upcoming-expos";
import { t } from "@/translations";
import { getWhatsAppLink } from "@/components/navigation/WhatsAppIcon";
import type { EnquiryIntent, ExpoEnquiryRequest } from "@/components/expo/ExpoEnquiry";
import { ExhibitionContact } from "@/components/expo/ExhibitionContact";

const intents: EnquiryIntent[] = ["Exhibit", "Visit as a buyer", "Speak"];
const emptyFields: Record<string, string> = {
  name: "",
  company: "",
  country: "",
  email: "",
  phone: "",
  message: "",
};
const fieldClass =
  "field-input w-full rounded-xl border-2 border-border/80 bg-background px-3 py-3 text-base text-foreground focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

export default function ExpoEnquiryDialog({
  open,
  onOpenChange,
  request,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: ExpoEnquiryRequest;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const { lang } = useLanguage();
  const cn = lang === "cn";
  const copy = (en: string, zh: string) => (cn ? zh : en);
  const [fields, setFields] = useState({ ...emptyFields });
  const submittingRef = useRef(false);
  const [expoId, setExpoId] = useState(request.expoId ?? "");
  const [intent, setIntent] = useState<EnquiryIntent>(request.intent ?? "Exhibit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedExpo, setConfirmedExpo] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<{ expo: string; url: string } | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY?.trim() ?? "";
  const configured = Boolean(
    accessKey && !/your[_ -]|placeholder|replace|example|xxxx/i.test(accessKey),
  );
  const emailAddress = t(lang).contact.sidebar.emailValue;

  // The request whose pre-selection the form currently reflects.
  const appliedRequestRef = useRef(request);
  // Set when a new request arrives while a submission is in flight.
  const deferredRequestRef = useRef(false);

  useEffect(() => {
    if (appliedRequestRef.current === request) return;
    // Preserve an in-flight submission if the visitor closes and reopens the
    // dialog; the new request is applied once the submission settles.
    if (submitting || submittingRef.current) {
      deferredRequestRef.current = true;
      return;
    }
    appliedRequestRef.current = request;
    if (deferredRequestRef.current) {
      // The submission that just settled owns the visible result: keep its
      // confirmation or error and everything the visitor chose or typed. Only
      // what the new request names explicitly moves the pre-selection, so a
      // plain reopen does not reset their chosen intent before a retry.
      deferredRequestRef.current = false;
      if (request.expoId !== undefined) setExpoId(request.expoId);
      if (request.intent !== undefined) setIntent(request.intent);
      return;
    }
    setExpoId(request.expoId ?? "");
    setIntent(request.intent ?? "Exhibit");
    setError(null);
    setConfirmedExpo(null);
    setEmailDraft(null);
    setFallbackUrl(null);
    setFields({ ...emptyFields });
  }, [request, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const data = new FormData(event.currentTarget);
    const expo = upcomingExpos.find((item) => item.id === expoId);
    const expoTitle = expo?.title[cn ? 1 : 0] ?? copy("General exhibition enquiry", "一般展会咨询");
    const subject = `Exhibition enquiry: ${expoTitle} — ${intent}`;
    const body = [
      `Exhibition: ${expoTitle}`,
      `I want to: ${intent}`,
      ...["name", "company", "country", "email", "phone"].map(
        (name) => `${name[0].toUpperCase()}${name.slice(1)}: ${String(data.get(name) ?? "")}`,
      ),
      "",
      "Message:",
      String(data.get("message") ?? ""),
    ].join("\r\n");
    const draftUrl = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setFallbackUrl(draftUrl);
    if (!configured) {
      setEmailDraft({ expo: expoTitle, url: draftUrl });
      try {
        window.location.assign(draftUrl);
      } catch {
        // Browsers without an email handler can still use the explicit draft link.
      }
      return;
    }
    data.set("expo", expoTitle);
    data.set("expo_id", expoId || "general");
    data.set("intent", intent);
    data.set("access_key", accessKey);
    data.set("from_name", "JU Fair Global — Exhibition Enquiry");
    data.set("subject", subject);
    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
        signal: controller.signal,
      });
      const result: { success?: boolean } = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Submission not accepted");
      setConfirmedExpo(expoTitle);
    } catch {
      setError(
        copy(
          "We could not confirm delivery. Your message is still in the form. Please try again or contact us by email or WhatsApp.",
          "我们无法确认是否发送成功。您的留言仍保留在表单中，请重试或通过电子邮件、WhatsApp 联系我们。",
        ),
      );
    } finally {
      window.clearTimeout(timeout);
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/60" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[101] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl bg-background p-5 text-foreground shadow-xl sm:p-8"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (returnFocus.current?.isConnected) returnFocus.current.focus();
          }}
        >
          <Dialog.Close
            aria-label={copy("Close enquiry form", "关闭咨询表单")}
            className="absolute right-3 top-3 grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-primary hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X size={22} aria-hidden="true" />
          </Dialog.Close>
          <Dialog.Title className="pr-10 text-2xl font-bold text-primary">
            {copy("Send us a message", "给我们留言")}
          </Dialog.Title>
          <Dialog.Description className="mb-6 mt-2 pr-6 text-sm leading-relaxed text-muted-foreground">
            {copy(
              "Tell us how you would like to take part. Fields marked * are required.",
              "请告诉我们您希望如何参与。标有 * 的字段为必填项。",
            )}
          </Dialog.Description>
          <ExhibitionContact className="mb-6" showEmail />
          {confirmedExpo ? (
            <div role="status" className="py-8 text-center">
              <Check size={36} className="mx-auto mb-4 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold text-primary">
                {copy("Message sent", "留言已发送")}
              </h2>
              <p className="my-4 break-words">
                {copy(
                  `Thank you. Your enquiry about ${confirmedExpo} was submitted successfully.`,
                  `谢谢。您关于${confirmedExpo}的咨询已成功提交。`,
                )}
              </p>
              <Dialog.Close className="btn-primary">{copy("Close", "关闭")}</Dialog.Close>
            </div>
          ) : emailDraft ? (
            <div role="status" className="py-6">
              <h2 className="text-xl font-bold text-primary">
                {copy("Email draft ready", "邮件草稿已准备好")}
              </h2>
              <p className="my-4 break-words">
                {copy(
                  `Your enquiry about ${emailDraft.expo} is ready to send in your email app. It has not been sent yet.`,
                  `您关于${emailDraft.expo}的咨询已准备好，请在邮件应用中发送。目前尚未发送。`,
                )}
              </p>
              <p className="mb-4 text-sm text-muted-foreground">
                {copy(
                  "If your email app did not open, use the link below or email us directly.",
                  "如果邮件应用未打开，请使用下方链接或直接给我们发送邮件。",
                )}
              </p>
              <div className="flex flex-wrap gap-3">
                <a href={emailDraft.url} className="btn-primary">
                  {copy("Open email draft", "打开邮件草稿")}
                </a>
                <button type="button" className="btn-outline" onClick={() => setEmailDraft(null)}>
                  {copy("Edit enquiry", "编辑咨询")}
                </button>
              </div>
              <a
                href={`mailto:${emailAddress}`}
                className="mt-4 inline-block break-all text-primary underline underline-offset-4"
              >
                {emailAddress}
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <input
                type="checkbox"
                name="botcheck"
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />
              <fieldset disabled={submitting} className="grid min-w-0 gap-4 sm:grid-cols-2">
                {[
                  {
                    name: "name",
                    label: copy("Name", "姓名"),
                    autoComplete: "name",
                    required: true,
                  },
                  {
                    name: "company",
                    label: copy("Company", "公司"),
                    autoComplete: "organization",
                    required: true,
                  },
                  {
                    name: "country",
                    label: copy("Country", "国家"),
                    autoComplete: "country-name",
                    required: true,
                  },
                  {
                    name: "email",
                    label: copy("Email", "电子邮件"),
                    autoComplete: "email",
                    type: "email",
                    required: true,
                  },
                  {
                    name: "phone",
                    label: copy("Phone", "电话"),
                    autoComplete: "tel",
                    type: "tel",
                    required: false,
                  },
                ].map((field) => (
                  <label
                    key={field.name}
                    className="grid min-w-0 gap-1.5 text-sm font-semibold text-primary"
                  >
                    <span>
                      {field.label}
                      {field.required ? " *" : copy(" (optional)", "（选填）")}
                    </span>
                    <input
                      name={field.name}
                      value={fields[field.name]}
                      onChange={(event) =>
                        setFields((current) => ({ ...current, [field.name]: event.target.value }))
                      }
                      type={field.type ?? "text"}
                      autoComplete={field.autoComplete}
                      required={field.required}
                      className={fieldClass}
                    />
                  </label>
                ))}
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-primary">
                  <span>{copy("I want to", "我希望")} *</span>
                  <select
                    name="intent"
                    value={intent}
                    onChange={(event) => setIntent(event.target.value as EnquiryIntent)}
                    className={fieldClass}
                    required
                  >
                    {intents.map((value, index) => (
                      <option key={value} value={value}>
                        {cn ? ["参展", "作为买家参观", "演讲"][index] : value}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-primary sm:col-span-2">
                  <span>{copy("Exhibition", "展会")}</span>
                  <select
                    name="expo_id"
                    value={expoId}
                    onChange={(event) => setExpoId(event.target.value)}
                    className={fieldClass}
                  >
                    <option value="">
                      {copy("General enquiry / Not decided yet", "一般咨询 / 尚未决定")}
                    </option>
                    {upcomingExpos.map((expo) => (
                      <option key={expo.id} value={expo.id}>
                        {expo.title[cn ? 1 : 0]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-primary sm:col-span-2">
                  <span>{copy("Message", "留言")} *</span>
                  <textarea
                    name="message"
                    value={fields.message}
                    onChange={(event) =>
                      setFields((current) => ({ ...current, message: event.target.value }))
                    }
                    required
                    rows={4}
                    maxLength={1200}
                    className={`${fieldClass} resize-y`}
                  />
                </label>
              </fieldset>
              {!configured && (
                <p className="mt-4 text-sm text-muted-foreground">
                  {copy(
                    "Continue to your email app to review and send your enquiry.",
                    "继续前往您的邮件应用，查看并发送咨询。",
                  )}
                </p>
              )}
              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-destructive p-3 text-sm text-destructive"
                >
                  <p>{error}</p>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <a
                      href={fallbackUrl ?? `mailto:${emailAddress}`}
                      className="font-semibold underline underline-offset-4"
                    >
                      {copy("Open email draft", "打开邮件草稿")}
                    </a>
                    <a
                      href={getWhatsAppLink()}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold underline underline-offset-4"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send size={18} aria-hidden="true" />{" "}
                {submitting
                  ? copy("Sending…", "发送中…")
                  : configured
                    ? copy("Send Message", "发送留言")
                    : copy("Open email draft", "打开邮件草稿")}
              </button>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
