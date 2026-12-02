"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  AlertCircle,
  FileImage,
  FileText,
  Loader2,
  RotateCcw,
  CheckCircle2,
  Maximize,
  Grid3X3,
  Printer,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import ConfigurationSidebar from "@/components/ConfigurationSidebar";
import PreviewCanvas from "@/components/PreviewCanvas";
import { getPhotoSession, saveSessionMeta } from "@/lib/storage/imageStore";
import {
  getPresetById,
  PAPER_SIZES,
  type PaperSizeConfig,
} from "@/config/countryPresets";
import {
  calculateLayoutMetrics,
  type CutGuideStyle,
  type PaperOrientation,
} from "@/lib/layout/layoutMath";
import { cn } from "@/lib/utils";

const DEFAULTS = {
  presetId: "us-passport",
  quantity: 2,
  photoWidthMm: 50.8,
  photoHeightMm: 50.8,
  gapMm: 4,
  marginMm: 5,
  paper: PAPER_SIZES[0], // 4x6 in
  orientation: "portrait" as PaperOrientation,
  centerGrid: true,
  cutGuideStyle: "corner" as CutGuideStyle,
  includeCalibrationBar: true,
  bgColor: "#ffffff",
} as const;

function PrintSheetContent() {
  const searchParams = useSearchParams();

  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    DEFAULTS.presetId
  );
  const [selectedPaper, setSelectedPaper] = useState<PaperSizeConfig>(
    DEFAULTS.paper
  );
  const [orientation, setOrientation] = useState<PaperOrientation>(
    DEFAULTS.orientation
  );
  const [centerGrid, setCenterGrid] = useState<boolean>(DEFAULTS.centerGrid);
  const [cutGuideStyle, setCutGuideStyle] = useState<CutGuideStyle>(
    DEFAULTS.cutGuideStyle
  );
  const [includeCalibrationBar, setIncludeCalibrationBar] = useState<boolean>(
    DEFAULTS.includeCalibrationBar
  );
  const [selectedBgColor, setSelectedBgColor] = useState<string>(
    DEFAULTS.bgColor
  );
  const [quantity, setQuantity] = useState<number>(DEFAULTS.quantity);
  const [photoWidthMm, setPhotoWidthMm] = useState<number>(
    DEFAULTS.photoWidthMm
  );
  const [photoHeightMm, setPhotoHeightMm] = useState<number>(
    DEFAULTS.photoHeightMm
  );
  const [gapMm, setGapMm] = useState<number>(DEFAULTS.gapMm);
  const [marginMm, setMarginMm] = useState<number>(DEFAULTS.marginMm);

  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloading, setDownloading] = useState<"none" | "pdf" | "png">(
    "none"
  );
  const [error, setError] = useState("");

  // Load persisted image + preset + background color from IndexedDB / URL
  useEffect(() => {
    let mounted = true;
    const paramPreset = searchParams.get("preset");
    const paramBg = searchParams.get("bg");

    getPhotoSession()
      .then((session) => {
        if (!mounted || !session) return;
        setImageBase64(session.imageBase64);

        const resolvedPresetId = paramPreset || session.presetId;
        if (resolvedPresetId && resolvedPresetId !== "custom") {
          const preset = getPresetById(resolvedPresetId);
          setSelectedPresetId(preset.id);
          setPhotoWidthMm(preset.widthMm);
          setPhotoHeightMm(preset.heightMm);

          // Automatically set a comfortable default photo count for the sheet
          const initialMetrics = calculateLayoutMetrics({
            paperWidthMm: DEFAULTS.paper.widthMm,
            paperHeightMm: DEFAULTS.paper.heightMm,
            orientation: DEFAULTS.orientation,
            photoWidthMm: preset.widthMm,
            photoHeightMm: preset.heightMm,
            gapMm: DEFAULTS.gapMm,
            marginMm: DEFAULTS.marginMm,
            quantity: 99,
            centerGrid: true,
          });
          if (initialMetrics.maxFit > 0) {
            setQuantity(initialMetrics.maxFit);
          }
        }

        const resolvedBg = paramBg || session.bgColorHex;
        if (resolvedBg) {
          setSelectedBgColor(resolvedBg);
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingImage(false);
      });
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  // Persist preset/bg tweaks
  useEffect(() => {
    if (!imageBase64) return;
    saveSessionMeta({
      presetId: selectedPresetId,
      bgColorHex: selectedBgColor,
    }).catch(() => {});
  }, [imageBase64, selectedPresetId, selectedBgColor]);

  // Pure synchronous layout calculation shared 1:1 with server engine
  const metrics = useMemo(
    () =>
      calculateLayoutMetrics({
        paperWidthMm: selectedPaper.widthMm,
        paperHeightMm: selectedPaper.heightMm,
        orientation,
        photoWidthMm,
        photoHeightMm,
        gapMm,
        marginMm,
        quantity,
        centerGrid,
      }),
    [
      selectedPaper.widthMm,
      selectedPaper.heightMm,
      orientation,
      photoWidthMm,
      photoHeightMm,
      gapMm,
      marginMm,
      quantity,
      centerGrid,
    ]
  );

  // Keep quantity clamped within valid sheet capacity
  useEffect(() => {
    if (metrics.maxFit > 0 && quantity > metrics.maxFit) {
      setQuantity(metrics.maxFit);
    }
  }, [metrics.maxFit, quantity]);

  const handleReset = () => {
    setSelectedPresetId(DEFAULTS.presetId);
    setSelectedPaper(DEFAULTS.paper);
    setOrientation(DEFAULTS.orientation);
    setCenterGrid(DEFAULTS.centerGrid);
    setCutGuideStyle(DEFAULTS.cutGuideStyle);
    setIncludeCalibrationBar(DEFAULTS.includeCalibrationBar);
    setSelectedBgColor(DEFAULTS.bgColor);
    setPhotoWidthMm(DEFAULTS.photoWidthMm);
    setPhotoHeightMm(DEFAULTS.photoHeightMm);
    setGapMm(DEFAULTS.gapMm);
    setMarginMm(DEFAULTS.marginMm);
    setQuantity(DEFAULTS.quantity);
  };

  const fetchPreciseLayout = async () => {
    setIsGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/generate-layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          quantity,
          photoWidthMm,
          photoHeightMm,
          gapMm,
          marginMm,
          paperWidthMm: selectedPaper.widthMm,
          paperHeightMm: selectedPaper.heightMm,
          orientation,
          centerGrid,
          cutGuideStyle,
          includeCalibrationBar,
          backgroundColorHex: selectedBgColor,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error || "Failed to generate layout");
      return data.layoutBase64 as string;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPNG = async () => {
    if (metrics.isOverflowing) {
      setError("Adjust margins or paper size before exporting.");
      return;
    }
    setDownloading("png");
    const output = await fetchPreciseLayout();
    if (output) {
      const a = document.createElement("a");
      a.href = output;
      a.download = `Photolizer_${selectedPaper.id.toUpperCase()}_${orientation}_300DPI.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setDownloading("none");
  };

  const handleExportPDF = async () => {
    if (metrics.isOverflowing) {
      setError("Adjust margins or paper size before exporting.");
      return;
    }
    setDownloading("pdf");
    setError("");
    try {
      const res = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          quantity,
          photoWidthMm,
          photoHeightMm,
          gapMm,
          marginMm,
          paperWidthMm: selectedPaper.widthMm,
          paperHeightMm: selectedPaper.heightMm,
          orientation,
          centerGrid,
          cutGuideStyle,
          includeCalibrationBar,
          backgroundColorHex: selectedBgColor,
          isA4: selectedPaper.id === "a4",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error || "Failed to generate print PDF.");
      const a = document.createElement("a");
      a.href = data.pdfBase64;
      a.download = `Photolizer_${selectedPaper.id.toUpperCase()}_${orientation}_PrintReady.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to generate print PDF."
      );
    } finally {
      setDownloading("none");
    }
  };

  const handleDirectPrint = () => {
    if (metrics.isOverflowing) {
      setError("Adjust margins or paper size before printing.");
      return;
    }
    window.print();
  };

  const exportDisabled =
    isGenerating || downloading !== "none" || metrics.isOverflowing;

  if (isLoadingImage) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 pt-24">
        <Loader2
          className="w-8 h-8 text-primary animate-spin"
          aria-label="Loading studio session"
        />
      </main>
    );
  }

  if (!imageBase64) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 max-w-sm"
        >
          <div className="w-16 h-16 mx-auto bg-muted rounded-2xl flex items-center justify-center">
            <AlertCircle
              className="w-7 h-7 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">No photo found</h1>
            <p className="text-sm text-muted-foreground font-medium">
              Upload a portrait first to configure your print sheet.
            </p>
          </div>
          <Link
            href="/upload"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-11 px-6 rounded-xl text-sm font-semibold"
            )}
          >
            Go to Upload
          </Link>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pt-20 sm:pt-24 pb-12 sm:pb-20 px-3 sm:px-5 md:px-6">
      {/* Dynamic physical @page print rules matching oriented paper size */}
      <style media="print">{`
        @page {
          size: ${metrics.sheetWidthMm}mm ${metrics.sheetHeightMm}mm;
          margin: 0;
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="no-print">
          <Link
            href={`/preview?preset=${encodeURIComponent(selectedPresetId)}&bg=${encodeURIComponent(selectedBgColor)}`}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "mb-2 sm:mb-3 h-10 px-3 text-muted-foreground hover:text-foreground rounded-xl text-sm"
            )}
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            Back to Preview
          </Link>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
              Print Sheet <span className="text-primary">Studio</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-2xl">
              Configure country size, paper format, orientation, and cut marks,
              then export at true 300&nbsp;DPI or print at 100% scale.
            </p>
          </div>
        </div>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="no-print p-3.5 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center gap-2.5"
            >
              <AlertCircle
                className="w-4 h-4 text-red-500 shrink-0"
                aria-hidden="true"
              />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Workspace: Preview+Exports appear FIRST on mobile, Sidebar on left on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 sm:gap-6 items-start">
          {/* Sidebar Controls */}
          <aside
            aria-label="Print sheet configuration"
            className="no-print order-2 lg:order-1 lg:sticky lg:top-20"
          >
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 scrollbar-thin">
                <ConfigurationSidebar
                  quantity={quantity}
                  setQuantity={setQuantity}
                  photoWidthMm={photoWidthMm}
                  setPhotoWidthMm={setPhotoWidthMm}
                  photoHeightMm={photoHeightMm}
                  setPhotoHeightMm={setPhotoHeightMm}
                  gapMm={gapMm}
                  setGapMm={setGapMm}
                  marginMm={marginMm}
                  setMarginMm={setMarginMm}
                  selectedPaper={selectedPaper}
                  setSelectedPaper={setSelectedPaper}
                  orientation={orientation}
                  setOrientation={setOrientation}
                  centerGrid={centerGrid}
                  setCenterGrid={setCenterGrid}
                  cutGuideStyle={cutGuideStyle}
                  setCutGuideStyle={setCutGuideStyle}
                  includeCalibrationBar={includeCalibrationBar}
                  setIncludeCalibrationBar={setIncludeCalibrationBar}
                  selectedBgColor={selectedBgColor}
                  setSelectedBgColor={setSelectedBgColor}
                  selectedPresetId={selectedPresetId}
                  setSelectedPresetId={setSelectedPresetId}
                  disabled={isGenerating}
                  maxFit={metrics.maxFit}
                  alternateOrientationMaxFit={
                    metrics.alternateOrientationMaxFit
                  }
                />

                <div className="h-px bg-border" />

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10 rounded-xl text-xs font-semibold"
                  onClick={handleReset}
                  disabled={isGenerating}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-2" aria-hidden="true" />
                  Reset to Defaults
                </Button>
              </div>
            </div>
          </aside>

          {/* Preview Canvas + Metrics + Exports */}
          <div className="order-1 lg:order-2 space-y-4 sm:space-y-5">
            <div className="bg-card border border-border rounded-2xl p-2.5 sm:p-4 shadow-sm flex min-h-[42vh] sm:min-h-[55vh] lg:min-h-[68vh]">
              <PreviewCanvas
                imageBase64={imageBase64}
                metrics={metrics}
                photoWidthMm={photoWidthMm}
                photoHeightMm={photoHeightMm}
                paperName={selectedPaper.name.split(" (")[0]}
                backgroundColorHex={selectedBgColor}
                cutGuideStyle={cutGuideStyle}
                includeCalibrationBar={includeCalibrationBar}
              />
            </div>

            {/* Sheet Info + Export Actions */}
            <div className="no-print bg-card border border-border rounded-2xl p-4 sm:p-5 md:p-6 shadow-sm">
              <div className="flex flex-col xl:flex-row xl:items-end gap-4 sm:gap-6">
                <div className="flex-1 space-y-2.5">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    {selectedPaper.name.split(" (")[0]} ({orientation}) Layout
                    Metrics
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    <div className="bg-muted/40 border border-border/70 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-500 mb-1"
                        aria-hidden="true"
                      />
                      <p className="text-base font-extrabold text-foreground tabular-nums">
                        {metrics.actualCount}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        Photos Placed
                      </p>
                    </div>

                    <div className="bg-muted/40 border border-border/70 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center">
                      <Maximize
                        className="w-4 h-4 text-primary mb-1"
                        aria-hidden="true"
                      />
                      <p className="text-base font-extrabold text-foreground tabular-nums">
                        {metrics.maxFit}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        Max Capacity
                      </p>
                    </div>

                    <div className="bg-muted/40 border border-border/70 rounded-xl p-2.5 sm:p-3 text-center flex flex-col items-center justify-center">
                      <Grid3X3
                        className="w-4 h-4 text-amber-500 mb-1"
                        aria-hidden="true"
                      />
                      <p className="text-base font-extrabold text-foreground tabular-nums">
                        {metrics.cols}&times;{metrics.rows}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        Grid Pattern
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5 xl:shrink-0 relative">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 px-4 rounded-xl text-xs font-semibold"
                    onClick={handleDirectPrint}
                    disabled={exportDisabled}
                    title="Print directly at 100% scale"
                  >
                    <Printer
                      className="w-4 h-4 mr-2 text-primary"
                      aria-hidden="true"
                    />
                    Print Sheet
                  </Button>

                  <Button
                    type="button"
                    className="h-11 px-5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm"
                    onClick={handleExportPDF}
                    disabled={exportDisabled}
                  >
                    {downloading === "pdf" ? (
                      <Loader2
                        className="w-4 h-4 mr-2 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileText className="w-4 h-4 mr-2" aria-hidden="true" />
                    )}
                    Download Print PDF
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 px-4 rounded-xl text-xs font-semibold"
                    onClick={handleExportPNG}
                    disabled={exportDisabled}
                  >
                    {downloading === "png" ? (
                      <Loader2
                        className="w-4 h-4 mr-2 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileImage className="w-4 h-4 mr-2" aria-hidden="true" />
                    )}
                    300&nbsp;DPI PNG
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PrintSheetPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background flex items-center justify-center pt-24">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </main>
      }
    >
      <PrintSheetContent />
    </Suspense>
  );
}
