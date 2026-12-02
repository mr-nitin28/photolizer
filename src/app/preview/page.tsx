"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Printer,
  Palette,
  Check,
  Crop,
  SlidersHorizontal,
  Globe,
  FileCheck2,
  RotateCcw,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getPhotoSession,
  saveProcessedImage,
  saveSessionMeta,
} from "@/lib/storage/imageStore";
import {
  BACKGROUND_COLORS,
  COUNTRY_PRESETS,
  getBackgroundColorById,
  getPresetById,
} from "@/config/countryPresets";
import { cn } from "@/lib/utils";
import BiometricCropperModal from "@/components/BiometricCropperModal";

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((b64.length * 3) / 4);
}

function PreviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] =
    useState<string>("us-passport");
  const [selectedBgColor, setSelectedBgColor] = useState<string>("#ffffff");

  // Subtle lighting touch-up controls
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);

  // Re-crop modal state
  const [recropOpen, setRecropOpen] = useState(false);

  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [downloadingPNG, setDownloadingPNG] = useState(false);
  const [downloadingEvisa, setDownloadingEvisa] = useState(false);
  const [evisaResultInfo, setEvisaResultInfo] = useState("");
  const [error, setError] = useState("");
  const [pngSuccess, setPngSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;
    const paramPreset = searchParams.get("preset");
    const paramBg = searchParams.get("bg");

    getPhotoSession()
      .then((session) => {
        if (!mounted || !session) return;
        setImageBase64(session.imageBase64);
        setSelectedPresetId(paramPreset || session.presetId || "us-passport");
        setSelectedBgColor(paramBg || session.bgColorHex || "#ffffff");
      })
      .finally(() => {
        if (mounted) setIsLoadingImage(false);
      });
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (!pngSuccess) return;
    const t = setTimeout(() => setPngSuccess(false), 2500);
    return () => clearTimeout(t);
  }, [pngSuccess]);

  const activePreset = getPresetById(selectedPresetId);

  const handlePresetChange = (nextPresetId: string) => {
    setSelectedPresetId(nextPresetId);
    const preset = getPresetById(nextPresetId);
    const recBg = getBackgroundColorById(preset.recommendedBg).hex;
    setSelectedBgColor(recBg);
    setEvisaResultInfo("");
    saveSessionMeta({ presetId: nextPresetId, bgColorHex: recBg }).catch(
      () => {}
    );
  };

  const handleBgChange = (hex: string) => {
    setSelectedBgColor(hex);
    setEvisaResultInfo("");
    saveSessionMeta({ presetId: selectedPresetId, bgColorHex: hex }).catch(
      () => {}
    );
  };

  // Render portrait onto an offscreen canvas with background color & lighting adjustments
  const renderAdjustedPortrait = useCallback(
    async (options: {
      widthPx?: number;
      heightPx?: number;
      bgHex: string;
      mimeType: "image/png" | "image/jpeg";
      jpegQuality?: number;
    }): Promise<string> => {
      if (!imageBase64) throw new Error("No image loaded");
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.src = imageBase64;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const targetW = options.widthPx || img.naturalWidth || 1200;
      const targetH =
        options.heightPx ||
        Math.round(targetW * (activePreset.heightMm / activePreset.widthMm));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      if (options.bgHex !== "transparent") {
        ctx.fillStyle = options.bgHex;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // Apply brightness/contrast filter cleanly before drawing image
      if (brightness !== 100 || contrast !== 100) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      }

      // Cover crop to preserve exact target aspect ratio without letterboxing
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const targetRatio = targetW / targetH;
      let drawW = targetW;
      let drawH = targetH;
      if (imgRatio > targetRatio) {
        drawH = targetH;
        drawW = targetH * imgRatio;
      } else {
        drawW = targetW;
        drawH = targetW / imgRatio;
      }

      ctx.drawImage(
        img,
        (targetW - drawW) / 2,
        (targetH - drawH) / 2,
        drawW,
        drawH
      );
      ctx.filter = "none";

      return canvas.toDataURL(options.mimeType, options.jpegQuality);
    },
    [imageBase64, activePreset.widthMm, activePreset.heightMm, brightness, contrast]
  );

  const handleDownloadPNG = async () => {
    if (!imageBase64) return;
    setDownloadingPNG(true);
    setError("");
    try {
      if (
        selectedBgColor === "transparent" &&
        brightness === 100 &&
        contrast === 100
      ) {
        triggerDownload(imageBase64, `Photolizer_${activePreset.id}_Transparent.png`);
      } else {
        const pngData = await renderAdjustedPortrait({
          bgHex: selectedBgColor,
          mimeType: "image/png",
        });
        triggerDownload(pngData, `Photolizer_${activePreset.id}_HD.png`);
      }
      setPngSuccess(true);
    } catch {
      setError("Failed to export image with background color.");
    } finally {
      setDownloadingPNG(false);
    }
  };

  // Binary-search JPEG compression to satisfy strict government digital portal KB limits
  const handleDownloadDigitalEvisa = async () => {
    if (!imageBase64) return;
    setDownloadingEvisa(true);
    setError("");
    setEvisaResultInfo("");
    try {
      const { widthPx, heightPx, maxKb } = activePreset.digitalSpec;
      const exportBg =
        selectedBgColor === "transparent" ? "#ffffff" : selectedBgColor;

      let low = 0.25;
      let high = 0.98;
      let bestUrl = await renderAdjustedPortrait({
        widthPx,
        heightPx,
        bgHex: exportBg,
        mimeType: "image/jpeg",
        jpegQuality: 0.92,
      });

      if (estimateDataUrlBytes(bestUrl) > maxKb * 1024) {
        for (let iter = 0; iter < 7; iter++) {
          const mid = (low + high) / 2;
          const candidate = await renderAdjustedPortrait({
            widthPx,
            heightPx,
            bgHex: exportBg,
            mimeType: "image/jpeg",
            jpegQuality: mid,
          });
          const kb = estimateDataUrlBytes(candidate) / 1024;
          if (kb <= maxKb) {
            bestUrl = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
      }

      const finalKb = Math.round(estimateDataUrlBytes(bestUrl) / 1024);
      setEvisaResultInfo(`${widthPx}×${heightPx} px • ${finalKb} KB`);
      triggerDownload(
        bestUrl,
        `Photolizer_${activePreset.id}_Digital_${widthPx}x${heightPx}.jpg`
      );
    } catch {
      setError("Failed to generate compressed digital e-visa JPEG.");
    } finally {
      setDownloadingEvisa(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!imageBase64) return;
    setDownloadingPDF(true);
    setError("");
    try {
      const adjustedPng =
        brightness !== 100 || contrast !== 100
          ? await renderAdjustedPortrait({
              bgHex: "transparent",
              mimeType: "image/png",
            })
          : imageBase64;

      const res = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          layoutBase64: adjustedPng,
          isA4: false,
          photoWidthMm: activePreset.widthMm,
          photoHeightMm: activePreset.heightMm,
          backgroundColorHex: selectedBgColor,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      triggerDownload(
        data.pdfBase64,
        `Photolizer_${activePreset.id}_${activePreset.widthMm}x${activePreset.heightMm}mm.pdf`
      );
    } catch {
      setError("Failed to export physical-size PDF. Please try again.");
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleGoToPrint = async () => {
    if (!imageBase64) return;
    // Bake brightness/contrast adjustments cleanly into session if modified
    if (brightness !== 100 || contrast !== 100) {
      const adjusted = await renderAdjustedPortrait({
        bgHex: "transparent",
        mimeType: "image/png",
      });
      await saveProcessedImage(adjusted, {
        presetId: selectedPresetId,
        bgColorHex: selectedBgColor,
      });
    } else {
      await saveSessionMeta({
        presetId: selectedPresetId,
        bgColorHex: selectedBgColor,
      });
    }
    router.push(
      `/print?preset=${encodeURIComponent(selectedPresetId)}&bg=${encodeURIComponent(selectedBgColor)}`
    );
  };

  const handleRecropConfirm = async (
    croppedBase64: string,
    _shouldRemoveBg: boolean,
    nextPresetId: string
  ) => {
    setRecropOpen(false);
    setImageBase64(croppedBase64);
    const preset = getPresetById(nextPresetId);
    const recBg = getBackgroundColorById(preset.recommendedBg).hex;
    setSelectedPresetId(nextPresetId);
    setSelectedBgColor(recBg);
    await saveProcessedImage(croppedBase64, {
      presetId: nextPresetId,
      bgColorHex: recBg,
    });
  };

  if (isLoadingImage) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 pt-24">
        <Loader2
          className="w-8 h-8 text-primary animate-spin"
          aria-label="Loading processed photo"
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
            <AlertCircle className="w-7 h-7 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">No photo loaded</h1>
            <p className="text-sm text-muted-foreground font-medium">
              Upload or capture a portrait first to customize your background and
              export formats.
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

  const isTransparent = selectedBgColor.toLowerCase() === "transparent";

  return (
    <main className="min-h-screen bg-background pt-22 sm:pt-24 pb-14 sm:pb-20 px-4 sm:px-6 relative overflow-hidden">
      <BiometricCropperModal
        isOpen={recropOpen}
        imageSrc={imageBase64}
        initialPresetId={selectedPresetId}
        onCancel={() => setRecropOpen(false)}
        onConfirm={handleRecropConfirm}
      />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top bar */}
        <div>
          <Link
            href="/upload"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "mb-3 h-10 px-3 text-muted-foreground hover:text-foreground rounded-xl text-sm"
            )}
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            Upload Different Photo
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight text-balance">
                Portrait Preview &amp;{" "}
                <span className="text-primary">Export</span>
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-2xl">
                Fine-tune lighting, pick an official consular background, export a
                single digital/PDF file, or tile multiple prints on a sheet.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRecropOpen(true)}
              className="h-10 px-4 rounded-xl text-xs font-semibold self-start md:self-auto"
            >
              <Crop className="w-4 h-4 mr-2 text-primary" aria-hidden="true" />
              Re-Crop Frame
            </Button>
          </div>
        </div>

        {/* Main Studio Card */}
        <div className="bg-card border border-border rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-8 lg:gap-12 items-start">
          {/* Left: Exact-Aspect Portrait Showcase */}
          <div className="flex flex-col items-center space-y-3 w-full">
            <div
              className="relative w-full max-w-[320px] rounded-2xl overflow-hidden border border-border shadow-md transition-colors duration-300 flex items-center justify-center"
              style={{
                aspectRatio: `${activePreset.widthMm} / ${activePreset.heightMm}`,
                backgroundColor: isTransparent
                  ? "transparent"
                  : selectedBgColor,
              }}
            >
              {isTransparent && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0iI2ZmZiI+PC9yZWN0Pgo8cmVjdCB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNlNWU3ZWIiPjwvcmVjdD4KPHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNlNWU3ZWIiPjwvcmVjdD4KPC9zdmc+')] -z-10 bg-repeat"
                />
              )}

              <Image
                src={imageBase64}
                alt={`${activePreset.name} passport portrait preview`}
                fill
                className="object-cover relative z-10"
                style={{
                  filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                }}
                unoptimized
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground font-mono tabular-nums">
              <span className="px-2.5 py-1 rounded-full bg-muted border border-border">
                {activePreset.flagEmoji} {activePreset.widthMm} &times;{" "}
                {activePreset.heightMm} mm
              </span>
              <span className="px-2.5 py-1 rounded-full bg-muted border border-border">
                Ratio {activePreset.aspectRatio}
              </span>
            </div>
          </div>

          {/* Right: Controls & Exports */}
          <div className="space-y-5 w-full">
            <AnimatePresence>
              {error && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="p-3.5 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" aria-hidden="true" />
                  <p className="font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Country Standard */}
            <div className="space-y-2 p-4 rounded-xl bg-muted/40 border border-border">
              <label
                htmlFor="preview-country-select"
                className="flex items-center gap-2 text-xs font-bold text-foreground"
              >
                <Globe className="w-4 h-4 text-primary" aria-hidden="true" />
                Target Country Standard
              </label>
              <select
                id="preview-country-select"
                value={selectedPresetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full text-xs font-semibold bg-card text-foreground border border-border rounded-lg px-3 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                {COUNTRY_PRESETS.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-card text-foreground"
                  >
                    {p.flagEmoji} {p.name}
                  </option>
                ))}
              </select>
              {activePreset.notes && (
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {activePreset.notes}
                </p>
              )}
            </div>

            {/* Background Color Swatches */}
            <div className="space-y-2.5 p-4 rounded-xl bg-muted/40 border border-border">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <Palette className="w-4 h-4 text-primary" aria-hidden="true" />
                  Consular Background Color
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {BACKGROUND_COLORS.find(
                    (c) => c.hex.toLowerCase() === selectedBgColor.toLowerCase()
                  )?.name ?? selectedBgColor}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Passport background color"
                className="flex flex-wrap items-center gap-2.5 pt-1"
              >
                {BACKGROUND_COLORS.map((bg) => {
                  const isSelected =
                    selectedBgColor.toLowerCase() === bg.hex.toLowerCase();
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={bg.name}
                      title={bg.name}
                      onClick={() => handleBgChange(bg.hex)}
                      className={`relative w-11 h-11 rounded-full border-2 transition-transform duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                        bg.borderClass
                      } ${
                        isSelected
                          ? "scale-105 ring-2 ring-primary ring-offset-2 ring-offset-card"
                          : "hover:scale-105"
                      }`}
                      style={{
                        backgroundColor:
                          bg.hex === "transparent" ? "transparent" : bg.hex,
                      }}
                    >
                      {bg.hex === "transparent" && (
                        <span className="text-[9px] font-bold text-muted-foreground">
                          PNG
                        </span>
                      )}
                      {isSelected && bg.hex !== "transparent" && (
                        <Check
                          aria-hidden="true"
                          className={`w-4 h-4 ${
                            bg.hex === "#ffffff" ||
                            bg.hex === "#f7f6f2" ||
                            bg.hex === "#e6e6e6"
                              ? "text-neutral-900"
                              : "text-white"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtle Studio Touch-Up */}
            <div className="space-y-3 p-4 rounded-xl bg-muted/40 border border-border">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <SlidersHorizontal
                    className="w-4 h-4 text-primary"
                    aria-hidden="true"
                  />
                  Lighting Touch-Up
                </span>
                {(brightness !== 100 || contrast !== 100) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBrightness(100);
                      setContrast(100);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium">
                    <label htmlFor="touchup-brightness">Brightness</label>
                    <span className="tabular-nums font-mono">{brightness}%</span>
                  </div>
                  <input
                    id="touchup-brightness"
                    type="range"
                    min={85}
                    max={115}
                    step={1}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full h-1.5 bg-border rounded-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium">
                    <label htmlFor="touchup-contrast">Contrast</label>
                    <span className="tabular-nums font-mono">{contrast}%</span>
                  </div>
                  <input
                    id="touchup-contrast"
                    type="range"
                    min={85}
                    max={115}
                    step={1}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full h-1.5 bg-border rounded-full accent-primary cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Single Photo Exports */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                type="button"
                onClick={handleDownloadPNG}
                disabled={downloadingPNG}
                className="h-11 rounded-xl text-xs font-semibold"
              >
                {downloadingPNG ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : pngSuccess ? (
                  <CheckCircle2
                    className="w-4 h-4 mr-2 text-emerald-300"
                    aria-hidden="true"
                  />
                ) : (
                  <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                <span aria-live="polite">
                  {pngSuccess ? "PNG Downloaded!" : "Download HD PNG"}
                </span>
              </Button>

              <Button
                type="button"
                onClick={handleDownloadPDF}
                disabled={downloadingPDF}
                variant="outline"
                className="h-11 rounded-xl text-xs font-semibold"
              >
                {downloadingPDF ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <FileText className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                Single-Card PDF ({activePreset.widthMm}&times;{activePreset.heightMm}mm)
              </Button>
            </div>

            {/* Digital E-Visa Optimized JPEG Export */}
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <FileCheck2
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Digital Portal E-Visa Export</span>
                </div>
                {evisaResultInfo && (
                  <span
                    aria-live="polite"
                    className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    {evisaResultInfo}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {activePreset.digitalSpec.label}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadDigitalEvisa}
                disabled={downloadingEvisa}
                className="w-full h-10 rounded-xl text-xs font-semibold border-emerald-500/40 hover:bg-emerald-500/10"
              >
                {downloadingEvisa ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="w-4 h-4 mr-2 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                )}
                Download Compressed Portal JPEG (&le; {activePreset.digitalSpec.maxKb} KB)
              </Button>
            </div>

            {/* Next Step: Multi-Photo Print Sheet */}
            <div className="pt-1">
              <Button
                type="button"
                onClick={handleGoToPrint}
                className="w-full h-12 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/20 group"
              >
                <Printer className="w-4 h-4 mr-2.5" aria-hidden="true" />
                Configure Multi-Photo Print Sheet
                <ArrowRight
                  className="w-4 h-4 ml-auto group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </Button>
              <p className="text-[11px] text-center text-muted-foreground font-medium mt-2">
                Tile on 4&times;6&quot;, 5&times;7&quot;, A4, or US Letter at 300 DPI with crop marks
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background flex items-center justify-center pt-24">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </main>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
