import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { UpcomingExpo } from "@/lib/content/upcoming-expos";
import { useLanguage } from "@/hooks/useLanguage";

export type EnquiryIntent = "Exhibit" | "Visit as a buyer" | "Speak";
export type ExpoEnquiryRequest = {
  expoId?: UpcomingExpo["id"];
  intent?: EnquiryIntent;
};

const ExpoEnquiryDialog = lazy(() => import("@/components/expo/ExpoEnquiryDialog"));
const ExpoEnquiryContext = createContext<{
  openEnquiry: (request?: ExpoEnquiryRequest) => void;
} | null>(null);

export function ExpoEnquiryProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [request, setRequest] = useState<ExpoEnquiryRequest | null>(null);
  const [open, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const openEnquiry = useCallback((next: ExpoEnquiryRequest = {}) => {
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRequest({ ...next });
    setOpen(true);
  }, []);

  return (
    <ExpoEnquiryContext.Provider value={{ openEnquiry }}>
      {children}
      {request && (
        <Suspense
          fallback={
            <p
              className="fixed bottom-4 left-4 z-[110] rounded-lg bg-background p-4 text-primary shadow-lg"
              role="status"
            >
              {lang === "cn" ? "正在加载咨询表单…" : "Loading enquiry form…"}
            </p>
          }
        >
          <ExpoEnquiryDialog
            open={open}
            onOpenChange={setOpen}
            request={request}
            returnFocus={returnFocus}
          />
        </Suspense>
      )}
    </ExpoEnquiryContext.Provider>
  );
}

export function useExpoEnquiry() {
  const context = useContext(ExpoEnquiryContext);
  if (!context) throw new Error("useExpoEnquiry must be used within ExpoEnquiryProvider");
  return context;
}
