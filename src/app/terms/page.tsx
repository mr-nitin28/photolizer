import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Printer, Scale } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Usage terms, consular compliance responsibility, and printing scale guidelines for Photolizer.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "h-9 px-3 text-muted-foreground hover:text-foreground rounded-xl"
          )}
        >
          <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
          Back to Home
        </Link>

        <header className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Photolizer provides client- and server-side layout utilities to help
            prepare document photographs cleanly and accurately.
          </p>
        </header>

        <div className="space-y-5">
          <section className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <Scale className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2>Official Inspection Responsibility</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Consular officers and government portals remain the final
              authority on photo acceptance. Always verify lighting, neutral
              expression, absence of glare or shadows, and current country rules
              before submitting official applications.
            </p>
          </section>

          <section className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <Printer className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2>100% Actual-Size Printing</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Downloaded PDFs embed exact physical dimensions in points. When
              printing at home or at a retail kiosk, always disable &ldquo;Fit to
              Page&rdquo; or &ldquo;Auto-Crop&rdquo; and print at{" "}
              <strong>100% Actual Size</strong>. Verify physical proportions
              using the included 20 mm calibration bar when enabled.
            </p>
          </section>

          <section className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <AlertTriangle className="w-5 h-5 text-amber-500" aria-hidden="true" />
              <h2>No Warranty</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This tool is provided &ldquo;as is&rdquo; without warranty of
              guaranteed visa or passport approval. You retain full ownership of
              all uploaded and exported images.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
