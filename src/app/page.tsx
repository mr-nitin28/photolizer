import Link from "next/link";
import {
  ArrowRight,
  Upload,
  Sparkles,
  Printer,
  CheckCircle2,
  ShieldCheck,
  Ruler,
  FileCheck2,
  Globe,
  Scissors,
  SlidersHorizontal,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { COUNTRY_PRESETS } from "@/config/countryPresets";
import { cn } from "@/lib/utils";
import HeroStudioPreview from "@/components/HeroStudioPreview";

const STEPS = [
  {
    step: "01",
    icon: Upload,
    title: "Capture & Align to Biometric Guides",
    description:
      "Upload a portrait, paste from clipboard, or snap a webcam selfie. Frame eyes, crown, and chin against country-specific biometric proportions with fine tilt straightening.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Swap Background & Tune Lighting",
    description:
      "Remove distracting backgrounds cleanly and switch between Pure White, UK Off-White, Neutral Grey, or Consular Blue/Red backdrops with subtle exposure touch-up.",
  },
  {
    step: "03",
    icon: Printer,
    title: "Export Digital E-Visa or 300 DPI Sheets",
    description:
      "Download exact-KB portal JPEGs, true-size single PDFs, or centered multi-photo sheets on 4×6\", 5×7\", A4, or US Letter with corner crop marks.",
  },
] as const;

const STUDIO_CAPABILITIES = [
  {
    icon: Globe,
    title: "Country-Specific Biometric Overlays",
    description:
      "Crown, eye-level, and chin zones adapt dynamically—50–69% for US 2×2\", 44–51% for Canada 50×70mm, and 70–80% for Schengen, UK, and India.",
  },
  {
    icon: FileCheck2,
    title: "Digital E-Visa KB Optimizer",
    description:
      "Automatically resizes to exact portal pixel dimensions and binary-searches JPEG compression to satisfy strict caps like ≤ 240 KB (US DS-160) or ≤ 30 KB (PAN).",
  },
  {
    icon: Scissors,
    title: "Print-Shop Corner Crop Marks",
    description:
      "Choose crisp corner L-ticks that sit outside your photo edges, subtle dashed frames, or borderless layout with an optional 20 mm calibration scale bar.",
  },
  {
    icon: SlidersHorizontal,
    title: "Orientation & Centering Control",
    description:
      "Flip between Portrait and Landscape paper orientations with live capacity tips—doubling 35×45 mm photos on a standard 4×6\" card from 4 to 8.",
  },
  {
    icon: Ruler,
    title: "True Millimeter Physical Scale",
    description:
      "Both Sharp 300 DPI PNGs and PDF-Lib documents embed exact millimeter dimensions, plus CSS @page physical sizing for direct browser printing.",
  },
  {
    icon: ShieldCheck,
    title: "IndexedDB Local Session Cache",
    description:
      "Zero accounts and zero permanent cloud photo databases. High-resolution exports stay local in your browser's IndexedDB until cleared.",
  },
] as const;

const PRINT_TIPS = [
  {
    title: "Kiosk Printing (4×6\" Photo Card)",
    detail:
      "Select 4 × 6 in paper, download the 300 DPI PNG or Print PDF, and upload as a regular 4×6 photo print at CVS, Walgreens, Walmart, or Boots. Turn off \"Auto-Crop\".",
  },
  {
    title: "Home Inkjet / Laser (100% Scale)",
    detail:
      "In your OS print dialog, select \"Actual Size / 100%\" (never \"Fit to Printable Area\") and match the paper size (4×6\", 5×7\", A4, or US Letter) on matte or glossy photo stock.",
  },
  {
    title: "Verify With the 20 mm Ruler",
    detail:
      "Measure the printed 20 mm scale check bar on your sheet with a physical ruler before cutting. If it measures exactly 20 mm, every photo matches embassy dimensions.",
  },
] as const;

export default function HomePage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://photolizer.app";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Photolizer",
    url: siteUrl,
    applicationCategory: "PhotographyApplication",
    operatingSystem: "Any",
    description:
      "Biometric passport photo alignment, background color replacement, e-visa JPEG compression, and 300 DPI multi-photo print sheet generator.",
    featureList: [
      "Country-specific biometric face alignment guides",
      "HD AI background removal and consular color swatches",
      "Digital e-visa KB optimizer",
      "300 DPI 4x6, 5x7, A4, and US Letter sheet tiling",
      "Exact physical millimeter PDF export",
    ],
  };

  return (
    <main className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent"
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-12 items-center">
          {/* Hero Copy & Primary CTAs */}
          <div className="space-y-6 text-center lg:text-left">
            <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary">
              <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
              300 DPI Biometric Passport &amp; Visa Studio
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08] text-balance">
              Official Passport Photos &amp; Print Sheets in Seconds
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
              Align any portrait to official biometric head-size rules, swap to
              consular backgrounds, optimize digital e-visa JPEGs, and export
              exact-scale 4&times;6&quot;, 5&times;7&quot;, A4, or US Letter
              sheets—without pharmacy markup or account signups.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                href="/upload"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "w-full sm:w-auto h-12 px-7 rounded-xl text-sm font-bold shadow-md shadow-blue-500/15"
                )}
              >
                Create Passport Photo
                <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
              </Link>
              <Link
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "w-full sm:w-auto h-12 px-7 rounded-xl text-sm font-semibold"
                )}
              >
                See Workflow &amp; Specs
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-muted-foreground font-medium">
              {[
                "11+ Country Presets",
                "Zero Account Required",
                "Exact Millimeter PDFs",
              ].map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-500"
                    aria-hidden="true"
                  />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Live Preview Card */}
          <HeroStudioPreview />
        </div>
      </section>

      {/* Step-by-Step Workflow */}
      <section
        id="how-it-works"
        className="py-16 sm:py-24 px-4 sm:px-6 bg-muted/35 border-y border-border scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight text-balance">
              Three Steps From Selfie to Cut-Ready Sheet
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Built for strict embassy dimensions, crisp edges, and reliable
              printing on everyday home or pharmacy photo paper.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="bg-card rounded-2xl p-6 sm:p-7 border border-border shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Studio Capabilities */}
      <section
        id="features"
        className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight text-balance">
              Engineered for Biometric &amp; Print Precision
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Every dimension, background swatch, and export container respects
              consular specifications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {STUDIO_CAPABILITIES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="bg-card rounded-2xl p-6 border border-border shadow-xs space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Standards Table */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 bg-muted/35 border-y border-border">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                Pre-Calibrated Country Specifications
              </h2>
              <p className="text-sm text-muted-foreground">
                Plus custom dimensions (`15–120 mm`) for ID badges, school
                cards, and local permits.
              </p>
            </div>
            <Link
              href="/upload"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 px-4 rounded-xl text-xs font-semibold self-start sm:self-auto"
              )}
            >
              Start With Any Preset
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                  <th className="py-3 px-4 font-bold">Country / Document</th>
                  <th className="py-3 px-4 font-bold">Print Size</th>
                  <th className="py-3 px-4 font-bold">Head Ratio</th>
                  <th className="py-3 px-4 font-bold">Digital Portal Spec</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COUNTRY_PRESETS.slice(0, 7).map((preset) => (
                  <tr key={preset.id} className="hover:bg-muted/25">
                    <td className="py-3 px-4 font-semibold text-foreground whitespace-nowrap">
                      <span aria-hidden="true" className="mr-2">
                        {preset.flagEmoji}
                      </span>
                      {preset.country} — {preset.document}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-muted-foreground whitespace-nowrap">
                      {preset.widthMm} &times; {preset.heightMm} mm
                    </td>
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                      {preset.biometric.headMinPct}–{preset.biometric.headMaxPct}%
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {preset.digitalSpec.widthPx}&times;
                      {preset.digitalSpec.heightPx} px (&le;{" "}
                      {preset.digitalSpec.maxKb} KB)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Printing & Cutting Guide */}
      <section
        id="printing-guide"
        className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Print Without Auto-Scaling Errors
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              The #1 reason DIY passport photos fail is printer scaling. Follow
              these three checks for 100% accurate sizing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRINT_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="p-6 rounded-2xl border border-border bg-card space-y-2.5"
              >
                <h3 className="text-sm font-bold text-foreground">
                  {tip.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-primary/8 border border-primary/20 p-6 sm:p-10 text-center space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Ready to Format Your Portrait?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
              Upload a photo or test the workflow immediately with our built-in
              sample portrait.
            </p>
            <Link
              href="/upload"
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full sm:w-auto h-12 px-8 rounded-xl text-sm font-bold shadow-md"
              )}
            >
              Open Photo Studio
              <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
