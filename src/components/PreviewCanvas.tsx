"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import type {
  CutGuideStyle,
  LayoutMetricsResult,
} from "@/lib/layout/layoutMath";

interface PreviewCanvasProps {
  imageBase64: string | null;
  metrics: LayoutMetricsResult;
  photoWidthMm: number;
  photoHeightMm: number;
  paperName: string;
  backgroundColorHex: string;
  cutGuideStyle: CutGuideStyle;
  includeCalibrationBar: boolean;
}

export default function PreviewCanvas({
  imageBase64,
  metrics,
  photoWidthMm,
  photoHeightMm,
  paperName,
  backgroundColorHex,
  cutGuideStyle,
  includeCalibrationBar,
}: PreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [paperSize, setPaperSize] = useState({ w: 0, h: 0 });

  const paperW = metrics.sheetWidthMm;
  const paperH = metrics.sheetHeightMm;
  const paperRatio = paperH / paperW;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const computeSize = () => {
      const style = window.getComputedStyle(el);
      const paddingX =
        parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const paddingY =
        parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

      // Reserve 84px total (42px per side) so CAD dimension rulers never clip
      const cw = Math.max(120, el.clientWidth - paddingX - 84);
      const ch = Math.max(120, el.clientHeight - paddingY - 84);

      let w = cw;
      let h = w * paperRatio;

      if (h > ch) {
        h = ch;
        w = h / paperRatio;
      }

      setPaperSize({ w: Math.floor(w), h: Math.floor(h) });
    };

    computeSize();
    const ro = new ResizeObserver(computeSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [paperRatio]);

  if (!imageBase64) return null;

  const isTransparent = backgroundColorHex.toLowerCase() === "transparent";
  const calBarWidthPct = (20 / paperW) * 100;
  const showCalibrationInPreview =
    includeCalibrationBar &&
    !metrics.isOverflowing &&
    metrics.cells.length > 0 &&
    paperH - (metrics.offsetYMm + metrics.gridHeightMm) >= 8;

  return (
    <div
      ref={containerRef}
      id="print-stage-wrapper"
      className="relative w-full flex-1 flex flex-col items-center justify-center p-3 sm:p-5 md:p-7 rounded-xl bg-neutral-100/80 dark:bg-neutral-950/70 bg-[radial-gradient(#d4d4d8_1.2px,transparent_1.2px)] dark:bg-[radial-gradient(#27272a_1.2px,transparent_1.2px)] [background-size:20px_20px] border border-border overflow-hidden min-h-[340px] sm:min-h-[460px]"
    >
      {paperSize.w > 0 && (
        <div
          className="relative flex items-center justify-center transition-[width,height] duration-200"
          style={{
            width: `${paperSize.w}px`,
            height: `${paperSize.h}px`,
          }}
        >
          {/* Physical Sheet Paper */}
          <div
            id="printable-sheet"
            className="absolute inset-0 bg-white shadow-[0_18px_45px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.06)] ring-1 ring-neutral-300/80 overflow-hidden"
            style={
              {
                "--print-sheet-width": `${paperW}mm`,
                "--print-sheet-height": `${paperH}mm`,
              } as React.CSSProperties
            }
          >
            {metrics.isOverflowing ? (
              <div
                role="alert"
                className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-2 bg-amber-50/90 text-amber-900"
              >
                <AlertTriangle className="w-6 h-6 text-amber-600" aria-hidden="true" />
                <p className="text-xs font-bold">
                  Photo + margins exceed {paperW}&times;{paperH} mm sheet
                </p>
                <p className="text-[11px] text-amber-800 max-w-[220px]">
                  Reduce Margin, switch Paper Orientation, or pick a larger
                  paper size.
                </p>
              </div>
            ) : (
              <>
                {metrics.cells.map((cell) => {
                  const leftPct = (cell.leftMm / paperW) * 100;
                  const topPct = (cell.topMm / paperH) * 100;
                  const widthPct = (photoWidthMm / paperW) * 100;
                  const heightPct = (photoHeightMm / paperH) * 100;

                  return (
                    <div
                      key={cell.index}
                      className="absolute"
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: `${widthPct}%`,
                        height: `${heightPct}%`,
                        backgroundColor: isTransparent
                          ? "transparent"
                          : backgroundColorHex,
                      }}
                    >
                      {isTransparent && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNmZmYiPjwvcmVjdD48cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZTJlOGYwIj48L3JlY3Q+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjQiIGhlaWdodD0iNCIgZmlsbD0iI2UyZThmMCI+PC9yZWN0Pjwvc3ZnPg==')] opacity-60 -z-10"
                        />
                      )}

                      <div
                        className={`relative w-full h-full overflow-hidden ${
                          cutGuideStyle === "dashed"
                            ? "outline-1 outline-dashed outline-neutral-400"
                            : ""
                        }`}
                      >
                        <Image
                          src={imageBase64}
                          alt={`Passport photo ${cell.index + 1}`}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>

                      {/* Corner Crop Tick Marks */}
                      {cutGuideStyle === "corner" && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-[3px]"
                        >
                          <span className="absolute top-0 left-0 w-2 h-2 border-t-[1.5px] border-l-[1.5px] border-neutral-600" />
                          <span className="absolute top-0 right-0 w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-neutral-600" />
                          <span className="absolute bottom-0 left-0 w-2 h-2 border-b-[1.5px] border-l-[1.5px] border-neutral-600" />
                          <span className="absolute bottom-0 right-0 w-2 h-2 border-b-[1.5px] border-r-[1.5px] border-neutral-600" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* 20 mm Physical Scale Calibration Bar */}
                {showCalibrationInPreview && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 pointer-events-none select-none"
                  >
                    <div
                      className="h-2 border-x border-neutral-600 flex items-center"
                      style={{
                        width: `${Math.max(24, (calBarWidthPct / 100) * paperSize.w)}px`,
                      }}
                    >
                      <div className="w-full h-px bg-neutral-600" />
                    </div>
                    <span className="text-[8px] font-mono font-bold text-neutral-600 whitespace-nowrap">
                      20 mm
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Width Dimension Indicator (CAD Style, hidden on print) */}
          <div
            aria-hidden="true"
            className="no-print absolute -bottom-8 left-0 right-0 flex items-center justify-between text-muted-foreground text-[10px] font-mono font-semibold select-none"
          >
            <div className="h-2 w-px bg-border" />
            <div className="h-px flex-1 bg-border mx-1.5 relative flex items-center justify-center">
              <span className="bg-background/90 px-2 py-0.5 rounded text-foreground/80 tabular-nums whitespace-nowrap border border-border/50">
                {paperW} mm ({paperName})
              </span>
            </div>
            <div className="h-2 w-px bg-border" />
          </div>

          {/* Height Dimension Indicator (CAD Style, hidden on print) */}
          <div
            aria-hidden="true"
            className="no-print absolute -right-8 top-0 bottom-0 flex flex-col items-center justify-between text-muted-foreground text-[10px] font-mono font-semibold select-none"
          >
            <div className="w-2 h-px bg-border" />
            <div className="w-px flex-1 bg-border my-1.5 relative flex items-center justify-center">
              <span className="bg-background/90 py-0.5 px-1.5 rounded absolute whitespace-nowrap rotate-90 origin-center text-foreground/80 tabular-nums border border-border/50">
                {paperH} mm
              </span>
            </div>
            <div className="w-2 h-px bg-border" />
          </div>
        </div>
      )}
    </div>
  );
}
