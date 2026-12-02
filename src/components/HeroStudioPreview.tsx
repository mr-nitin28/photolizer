"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Printer, Ruler } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HERO_DEMOS = [
  {
    id: "us",
    label: "US 2×2 in",
    dims: "50.8 × 50.8 mm",
    sheetYield: "2×3 on 5×7\" • 2 on 4×6\"",
    ratio: "1 / 1",
    bgHex: "#ffffff",
    bgName: "Pure White",
    cols: 2,
    count: 4,
  },
  {
    id: "eu",
    label: "Schengen / UK",
    dims: "35 × 45 mm",
    sheetYield: "4×2 on 4×6\" Landscape",
    ratio: "35 / 45",
    bgHex: "#e6e6e6",
    bgName: "Neutral Grey",
    cols: 4,
    count: 8,
  },
  {
    id: "my",
    label: "Malaysia",
    dims: "35 × 50 mm",
    sheetYield: "2×2 on 4×6\" Portrait",
    ratio: "35 / 50",
    bgHex: "#2b82d9",
    bgName: "Consular Blue",
    cols: 2,
    count: 4,
  },
] as const;

export default function HeroStudioPreview() {
  const [activeId, setActiveId] = useState<(typeof HERO_DEMOS)[number]["id"]>("eu");
  const demo = HERO_DEMOS.find((d) => d.id === activeId) ?? HERO_DEMOS[1];

  return (
    <div className="relative rounded-3xl border border-border bg-card p-4 sm:p-5 shadow-xl">
      {/* Studio Window Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-border">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Sample country format preview">
          {HERO_DEMOS.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(item.id)}
                className={`px-3 min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-mono font-semibold text-muted-foreground tabular-nums">
          {demo.dims}
        </span>
      </div>

      {/* Interactive Split: Biometric Single Card + Print Sheet Yield */}
      <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-4 pt-4 items-center">
        {/* Biometric Card */}
        <div className="flex flex-col items-center gap-2">
          <div
            className="relative w-32 sm:w-full rounded-xl overflow-hidden border border-border shadow-sm transition-colors duration-200"
            style={{
              aspectRatio: demo.ratio,
              backgroundColor: demo.bgHex,
            }}
          >
            <Image
              src="/mock_passport_photo.png"
              alt="Sample passport portrait framed with biometric guides"
              fill
              priority
              sizes="(max-width: 640px) 128px, 160px"
              className="object-cover"
            />
            {/* Subtle biometric alignment guide indicator */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
            >
              <div className="absolute top-[10%] left-0 right-0 border-t border-dashed border-amber-500/70" />
              <div className="absolute top-[42%] left-0 right-0 border-t border-dashed border-emerald-500/80" />
              <div className="absolute top-[80%] left-0 right-0 border-t border-dashed border-amber-500/70" />
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            {demo.bgName}
          </span>
        </div>

        {/* Simulated 300 DPI Sheet Output */}
        <div className="rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-border p-3.5 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-foreground">
              <Printer className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              300 DPI Sheet Output
            </span>
            <span>{demo.sheetYield}</span>
          </div>

          <div className="bg-white rounded-lg p-2.5 border border-neutral-300 shadow-sm">
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${demo.cols}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: demo.count }).map((_, i) => (
                <div
                  key={i}
                  className="relative overflow-hidden border border-dashed border-neutral-300"
                  style={{
                    aspectRatio: demo.ratio,
                    backgroundColor: demo.bgHex,
                  }}
                >
                  <Image
                    src="/mock_passport_photo.png"
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-center gap-1 text-[9px] font-mono text-neutral-500">
              <Ruler className="w-3 h-3" aria-hidden="true" />
              <span>20 mm 100% Scale Check Bar</span>
            </div>
          </div>

          <Link
            href="/upload"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-full h-9 rounded-xl text-xs font-semibold"
            )}
          >
            Try This Sample Portrait in Studio
          </Link>
        </div>
      </div>
    </div>
  );
}
