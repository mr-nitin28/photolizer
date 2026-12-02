import type { Metadata } from "next";
import { Shield, Zap, Lock, CheckCircle2 } from "lucide-react";
import UploadBox from "@/components/UploadBox";

export const metadata: Metadata = {
  title: "Upload & Align Passport Photo",
  description:
    "Upload a smartphone portrait or take a live selfie, align your head to official biometric guidelines, and swap to consular backgrounds.",
  alternates: { canonical: "/upload" },
};

const TRUST_HINTS = [
  { icon: Zap, text: "Fast biometric crop & cutout" },
  { icon: Shield, text: "Zero cloud photo accounts" },
  { icon: Lock, text: "Cached locally in IndexedDB" },
] as const;

const PREP_CHECKLIST = [
  "Even front lighting with zero harsh wall shadows",
  "Neutral expression, eyes open, mouth closed",
  "Look straight into camera; remove thick frames or glare",
] as const;

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-background pt-24 sm:pt-28 pb-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight text-balance">
            Upload Your Portrait
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto font-medium leading-relaxed">
            Frame your face to official country dimensions, swap backgrounds in
            HD, and print exact 300 DPI sheets.
          </p>
        </div>

        <UploadBox />

        {/* Photo compliance quick tips */}
        <section
          aria-label="Portrait preparation tips"
          className="rounded-2xl border border-border bg-card/70 p-4 sm:p-5 space-y-2.5"
        >
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Before You Shoot or Upload
          </h2>
          <ul className="grid gap-2 sm:grid-cols-3">
            {PREP_CHECKLIST.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2 text-xs text-foreground/85 leading-snug"
              >
                <CheckCircle2
                  className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Trust hints */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {TRUST_HINTS.map((hint) => {
            const Icon = hint.icon;
            return (
              <span
                key={hint.text}
                className="flex items-center gap-2 text-xs sm:text-sm font-medium text-muted-foreground"
              >
                <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
                {hint.text}
              </span>
            );
          })}
        </div>
      </div>
    </main>
  );
}
