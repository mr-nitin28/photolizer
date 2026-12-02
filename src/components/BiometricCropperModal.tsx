"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Check,
  X,
  Sparkles,
  Maximize2,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { COUNTRY_PRESETS, getPresetById } from "@/config/countryPresets";

interface BiometricCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  initialPresetId?: string;
  onCancel: () => void;
  onConfirm: (
    croppedBase64: string,
    shouldRemoveBg: boolean,
    presetId: string
  ) => void;
}

export default function BiometricCropperModal({
  isOpen,
  imageSrc,
  initialPresetId = "us-passport",
  onCancel,
  onConfirm,
}: BiometricCropperModalProps) {
  const [selectedPresetId, setSelectedPresetId] =
    useState<string>(initialPresetId);
  const [shouldRemoveBg, setShouldRemoveBg] = useState(true);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [baseRotation, setBaseRotation] = useState(0); // 0, 90, 180, 270
  const [tiltDeg, setTiltDeg] = useState(0); // -15 to +15 fine straighten

  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [imageError, setImageError] = useState("");
  const [frameSize, setFrameSize] = useState({ w: 300, h: 300 });
  const [isDragging, setIsDragging] = useState(false);

  const imageObjRef = useRef<HTMLImageElement | null>(null);
  const cropFrameRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  // Active pointer tracking for mouse drag, single-touch drag, and two-finger pinch
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panStartRef = useRef({ x: 0, y: 0 });
  const dragAnchorRef = useRef({ x: 0, y: 0 });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef(1);

  const preset = getPresetById(selectedPresetId);
  const targetRatio = preset.widthMm / preset.heightMm;
  const totalRotation = baseRotation + tiltDeg;

  // Load image and track natural dimensions
  useEffect(() => {
    if (!imageSrc) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageError("");
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageObjRef.current = img;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setBaseRotation(0);
      setTiltDeg(0);
    };
    img.onerror = () => {
      imageObjRef.current = null;
      setImageError(
        "Could not decode this image format. Please upload a standard JPG, PNG, or WEBP."
      );
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Measure real rendered crop box width/height so preview and export stay 1:1
  useEffect(() => {
    if (!isOpen) return;
    const el = cropFrameRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ w: rect.width, h: rect.height });
      }
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, targetRatio]);

  // Escape key & focus handling
  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus?.();
    };
  }, [isOpen, onCancel]);

  // Compute exact cover dimensions matching export canvas and live DOM preview
  const computeCoverDimensions = useCallback(
    (containerW: number) => {
      if (naturalSize.w <= 0 || naturalSize.h <= 0) {
        return { unrotW: containerW, unrotH: containerW / targetRatio };
      }
      const isQuarterTurn = Math.abs(baseRotation % 180) === 90;
      const effRatio = isQuarterTurn
        ? naturalSize.h / naturalSize.w
        : naturalSize.w / naturalSize.h;
      const containerH = containerW / targetRatio;

      let visW = containerW;
      let visH = containerW / effRatio;
      if (visH < containerH) {
        visH = containerH;
        visW = containerH * effRatio;
      }

      return {
        unrotW: isQuarterTurn ? visH : visW,
        unrotH: isQuarterTurn ? visW : visH,
      };
    },
    [naturalSize.w, naturalSize.h, baseRotation, targetRatio]
  );

  // Unified Pointer Events for desktop mouse, stylus, mobile drag, and 2-finger pinch
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragAnchorRef.current = { x: e.clientX, y: e.clientY };
      panStartRef.current = { ...pan };
      pinchStartDistRef.current = null;
    } else if (pointersRef.current.size === 2) {
      setIsDragging(false);
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartDistRef.current = dist;
      pinchStartZoomRef.current = zoom;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1 && isDragging) {
      const dx = e.clientX - dragAnchorRef.current.x;
      const dy = e.clientY - dragAnchorRef.current.y;
      setPan({
        x: panStartRef.current.x + dx,
        y: panStartRef.current.y + dy,
      });
    } else if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextZoom = pinchStartZoomRef.current * (dist / pinchStartDistRef.current);
      setZoom(Math.min(3.5, Math.max(0.5, nextZoom)));
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      dragAnchorRef.current = { ...remaining };
      panStartRef.current = { ...pan };
      setIsDragging(true);
    } else if (pointersRef.current.size === 0) {
      setIsDragging(false);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.07 : 0.93;
    setZoom((prev) => Math.min(3.5, Math.max(0.5, prev * factor)));
  };

  const handleRotate90 = () => {
    setBaseRotation((prev) => (prev + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBaseRotation(0);
    setTiltDeg(0);
  };

  const handleApplyCrop = () => {
    const img = imageObjRef.current;
    if (!img) return;

    const exportWidth = 1200;
    const exportHeight = Math.round(exportWidth / targetRatio);

    const canvas = document.createElement("canvas");
    canvas.width = exportWidth;
    canvas.height = exportHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, exportWidth, exportHeight);

    const renderedFrameWidth =
      cropFrameRef.current?.getBoundingClientRect().width || frameSize.w || 300;
    const scaleFactor = exportWidth / renderedFrameWidth;
    const { unrotW, unrotH } = computeCoverDimensions(exportWidth);

    ctx.save();
    ctx.translate(exportWidth / 2, exportHeight / 2);
    ctx.translate(pan.x * scaleFactor, pan.y * scaleFactor);
    ctx.rotate((totalRotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, -unrotW / 2, -unrotH / 2, unrotW, unrotH);
    ctx.restore();

    const croppedBase64 = canvas.toDataURL("image/jpeg", 0.95);
    onConfirm(croppedBase64, shouldRemoveBg, selectedPresetId);
  };

  const previewImgDims = computeCoverDimensions(frameSize.w);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-md overscroll-contain"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cropper-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="bg-card text-card-foreground border border-border rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[94dvh] outline-none"
          >
            {/* Header */}
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-border flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2
                  id="cropper-modal-title"
                  className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2"
                >
                  <Maximize2
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  Biometric Face Alignment &amp; Crop
                </h2>
                <p className="text-xs text-muted-foreground font-medium mt-0.5">
                  Drag or pinch to align eyes &amp; chin to official{" "}
                  <span className="font-semibold text-foreground">
                    {preset.country}
                  </span>{" "}
                  guides
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close cropper modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Dedicated Preset Bar (Non-overlapping flex header) */}
            <div className="px-4 py-2.5 bg-neutral-900 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <label
                  htmlFor="cropper-preset-select"
                  className="text-[11px] font-semibold text-neutral-400 shrink-0"
                >
                  Standard:
                </label>
                <select
                  id="cropper-preset-select"
                  value={selectedPresetId}
                  onChange={(e) => setSelectedPresetId(e.target.value)}
                  className="flex-1 bg-neutral-800 text-white text-xs font-semibold px-2.5 py-1.5 min-h-[36px] rounded-lg border border-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                >
                  {COUNTRY_PRESETS.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-neutral-900 text-white"
                    >
                      {p.flagEmoji} {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset zoom, pan, and rotation"
                className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-3 min-h-[36px] rounded-lg border border-neutral-700 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            {/* Interactive Viewport */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col items-center justify-center bg-neutral-950 relative select-none">
              {imageError ? (
                <div
                  role="alert"
                  className="p-5 max-w-sm rounded-2xl bg-red-950/50 border border-red-800 text-red-200 text-center space-y-2"
                >
                  <AlertCircle
                    className="w-6 h-6 mx-auto text-red-400"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold">{imageError}</p>
                </div>
              ) : (
                <>
                  {/* Crop Boundary Container: dynamically sized to stay within viewport */}
                  <div
                    ref={cropFrameRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUpOrCancel}
                    onPointerCancel={handlePointerUpOrCancel}
                    onWheel={handleWheel}
                    className="relative rounded-xl overflow-hidden cursor-grab active:cursor-grabbing border-2 border-blue-500 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] flex items-center justify-center touch-none bg-neutral-900"
                    style={{
                      width: `min(72vw, calc(42dvh * ${targetRatio}), 320px)`,
                      aspectRatio: `${targetRatio}`,
                    }}
                  >
                    {imageSrc && (
                      <div
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        style={{
                          transform: `translate(${pan.x}px, ${pan.y}px) rotate(${totalRotation}deg) scale(${zoom})`,
                          transformOrigin: "center center",
                          transition: isDragging
                            ? "none"
                            : "transform 0.12s ease-out",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageSrc}
                          alt="Source portrait being aligned"
                          style={{
                            width: `${previewImgDims.unrotW}px`,
                            height: `${previewImgDims.unrotH}px`,
                            maxWidth: "none",
                            maxHeight: "none",
                          }}
                          className="select-none shrink-0"
                          draggable={false}
                        />
                      </div>
                    )}

                    {/* Dynamic Biometric Overlay Guides driven by selected country */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none z-10"
                    >
                      {/* Crown top guideline */}
                      <div
                        className="absolute left-0 right-0 border-t border-dashed border-amber-400/90 flex justify-end pr-1.5"
                        style={{ top: `${preset.biometric.crownTopPct}%` }}
                      >
                        <span className="text-[9px] font-bold text-amber-200 bg-black/70 px-1.5 py-0.5 rounded mt-0.5">
                          Crown
                        </span>
                      </div>

                      {/* Eye level guideline */}
                      <div
                        className="absolute left-0 right-0 border-t border-dashed border-emerald-400/95 flex justify-end pr-1.5"
                        style={{ top: `${preset.biometric.eyeTopPct}%` }}
                      >
                        <span className="text-[9px] font-bold text-emerald-200 bg-black/70 px-1.5 py-0.5 rounded mt-0.5">
                          Eye Level
                        </span>
                      </div>

                      {/* Chin guideline */}
                      <div
                        className="absolute left-0 right-0 border-t border-dashed border-amber-400/90 flex justify-end pr-1.5"
                        style={{ top: `${preset.biometric.chinBottomPct}%` }}
                      >
                        <span className="text-[9px] font-bold text-amber-200 bg-black/70 px-1.5 py-0.5 rounded -translate-y-full mb-0.5">
                          Chin
                        </span>
                      </div>

                      {/* Center vertical crosshair */}
                      <div className="absolute top-0 bottom-0 left-1/2 w-px border-l border-white/25" />

                      {/* Dynamic Facial Oval matching country head % */}
                      <div
                        className="absolute left-[18%] right-[18%] rounded-full border-2 border-dashed border-white/70 flex items-end justify-center pb-2"
                        style={{
                          top: `${preset.biometric.crownTopPct}%`,
                          bottom: `${100 - preset.biometric.chinBottomPct}%`,
                        }}
                      >
                        <span className="text-[9px] font-bold text-white/90 bg-black/60 px-2 py-0.5 rounded-full">
                          Fit Head
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Country biometric rule pill */}
                  <p className="mt-2.5 text-[11px] font-medium text-neutral-300 bg-neutral-900/90 border border-neutral-800 px-3 py-1 rounded-full z-20 text-center">
                    {preset.biometric.ruleLabel}
                  </p>

                  {/* Transform Controls Toolbar */}
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 z-20 bg-neutral-900 p-2 rounded-xl border border-neutral-800 shadow-md w-full max-w-md">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setZoom((z) => Math.max(0.5, z - 0.12))}
                        aria-label="Zoom out"
                        className="h-10 w-10 text-neutral-300 hover:text-white hover:bg-neutral-800"
                      >
                        <ZoomOut className="w-4 h-4" aria-hidden="true" />
                      </Button>
                      <span className="text-xs font-bold text-neutral-300 tabular-nums w-12 text-center">
                        {Math.round(zoom * 100)}%
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setZoom((z) => Math.min(3.5, z + 0.12))}
                        aria-label="Zoom in"
                        className="h-10 w-10 text-neutral-300 hover:text-white hover:bg-neutral-800"
                      >
                        <ZoomIn className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>

                    <div className="w-px h-6 bg-neutral-700 hidden sm:block" />

                    {/* Straighten / Fine Tilt Slider (-15 to +15 deg) */}
                    <div className="flex items-center gap-2 px-1">
                      <label
                        htmlFor="cropper-tilt-slider"
                        className="text-[11px] font-semibold text-neutral-400 inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <SlidersHorizontal
                          className="w-3.5 h-3.5 text-blue-400"
                          aria-hidden="true"
                        />
                        Tilt
                      </label>
                      <input
                        id="cropper-tilt-slider"
                        type="range"
                        min={-15}
                        max={15}
                        step={0.5}
                        value={tiltDeg}
                        aria-label="Straighten head tilt angle"
                        onChange={(e) => setTiltDeg(Number(e.target.value))}
                        className="w-24 sm:w-28 h-1.5 bg-neutral-700 rounded-full accent-blue-500 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-neutral-300 w-9 text-right tabular-nums">
                        {tiltDeg > 0 ? `+${tiltDeg}` : tiltDeg}&deg;
                      </span>
                    </div>

                    <div className="w-px h-6 bg-neutral-700 hidden sm:block" />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={handleRotate90}
                      aria-label="Rotate 90 degrees clockwise"
                      className="h-10 w-10 text-neutral-300 hover:text-white hover:bg-neutral-800"
                    >
                      <RotateCw className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/* Footer Controls & Actions */}
            <div className="p-3.5 sm:p-5 bg-card border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3.5 shrink-0">
              <label className="flex items-center gap-2.5 min-h-[40px] cursor-pointer text-xs font-semibold text-foreground select-none">
                <input
                  type="checkbox"
                  checked={shouldRemoveBg}
                  onChange={(e) => setShouldRemoveBg(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
                <span className="flex items-center gap-1.5">
                  <Sparkles
                    className="w-3.5 h-3.5 text-primary"
                    aria-hidden="true"
                  />
                  Remove Background with AI (via Remove.bg)
                </span>
              </label>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  className="flex-1 sm:flex-none h-11 px-4 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!!imageError || naturalSize.w === 0}
                  onClick={handleApplyCrop}
                  className="flex-1 sm:flex-none h-11 px-6 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/20"
                >
                  <Check className="w-4 h-4 mr-1.5" aria-hidden="true" />
                  Confirm &amp; Continue
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
