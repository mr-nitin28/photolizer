import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield, HardDrive, Cpu, Cloud } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy Policy & Data Handling",
  description:
    "How Photolizer handles portrait uploads, browser IndexedDB caching, ephemeral server image tiling, and optional Remove.bg background segmentation.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
            Privacy Policy &amp; Data Handling
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Photolizer is designed around ephemeral processing and local browser
            storage so sensitive ID portraits are never stored in any account
            database or cloud bucket.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
            <HardDrive className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">
              1. Local Browser Storage
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your cropped portrait and studio settings stay inside your own
              browser&apos;s IndexedDB (`photolizer_db`) with sessionStorage
              fallback. Clearing site data removes everything immediately.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
            <Cpu className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">
              2. Ephemeral Sheet Generation
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              When exporting 300 DPI PNG or vector PDF sheets via{" "}
              <code>/api/generate-layout</code> or <code>/api/export-pdf</code>,
              buffers are processed strictly in RAM and discarded right after
              responding.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
            <Cloud className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">
              3. Optional AI Background Removal
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If &ldquo;Remove Background with AI&rdquo; is checked, your
              cropped portrait is forwarded transiently over HTTPS to the{" "}
              <strong>Remove.bg API</strong> solely to produce the transparent
              cutout. Uncheck that option to keep processing 100% offline from
              third-party AI APIs.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
            <Shield className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">
              4. Zero Accounts or Tracking
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No signups, facial recognition indexing, or ad trackers are used.
              Theme preference is stored solely in <code>localStorage</code>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
