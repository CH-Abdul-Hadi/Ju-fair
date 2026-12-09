import { useEffect, useState } from "react";

// Single source for the exhibition-enquiry contact, shared by the exhibition
// pages, the enquiry dialog and the site-wide footer.
export const EXHIBITION_CONTACT = {
  name: "Justina Han",
  initials: "JH",
  email: "justinahan@jufairglobal.com",
  wechat: "Justina_Han",
  phone: "+86 189 1690 9892",
  phoneHref: "tel:+8618916909892",
} as const;

export function useCopyWeChat() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EXHIBITION_CONTACT.wechat);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (insecure origin, permissions). The ID stays
      // visible and selectable, so there is nothing further to do.
    }
  };

  return { copied, copy };
}
