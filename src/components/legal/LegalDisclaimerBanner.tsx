import { AlertTriangle } from "lucide-react";
import { LEGAL_AWARENESS_DISCLAIMER_EN, LEGAL_AWARENESS_DISCLAIMER_TE, type Locale } from "@/types";

export function LegalDisclaimerBanner({ locale }: { locale: Locale }) {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="space-y-1">
          <p className="font-bold te-prose">{LEGAL_AWARENESS_DISCLAIMER_TE}</p>
          {locale === "en" ? (
            <p className="text-xs text-amber-900">{LEGAL_AWARENESS_DISCLAIMER_EN}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
