"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  AlertCircle,
  ImageIcon,
  Sparkles,
  Shield,
  Zap,
  Camera,
  X,
  RefreshCw,
  ArrowRight,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveProcessedImage } from "@/lib/storage/imageStore";
import {
  getBackgroundColorById,
  getPresetById,
} from "@/config/countryPresets";
import BiometricCropperModal from "@/components/BiometricCropperModal";

const PROCESSING_STEPS = [
  { text: "Analyzing portrait contours…", icon: ImageIcon },
  { text: "Detecting facial boundaries & hair…", icon: Sparkles },
  { text: "Removing background in HD…", icon: Zap },
  { text: "Polishing high-resolution edges…", icon: Shield },
] as const;

export default function UploadBox() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState(0);

  // Biometric Cropper Modal state
  const [cropperOpen, setCropperOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [fallbackState, setFallbackState] = useState<{
    image: string;
    presetId: string;
  } | null>(null);

  // Camera capture state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setProcessingStep((prev) => (prev + 1) % PROCESSING_STEPS.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [loading]);

  // Attach MediaStream AFTER <video> element mounts when cameraActive turns true
  useEffect(() => {
    if (!cameraActive || !streamRef.current || !videoRef.current) return;
    const videoEl = videoRef.current;
    videoEl.srcObject = streamRef.current;
    videoEl.play().catch(() => {
      // Autoplay handled by user gesture or muted attribute
    });
  }, [cameraActive]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError(
        "File size exceeds the 20 MB upload limit. Please select a smaller portrait."
      );
      return;
    }

    setError("");
    setFallbackState(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setRawImageSrc(reader.result as string);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
  }, []);

  // Support clipboard paste (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (loading || cameraActive || cropperOpen) return;
      if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
        const file = e.clipboardData.files[0];
        if (file.type.startsWith("image/")) {
          e.preventDefault();
          handleFile(file);
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [loading, cameraActive, cropperOpen, handleFile]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Sample portrait loader for quick testing
  const handleUseSamplePortrait = async () => {
    setError("");
    setFallbackState(null);
    try {
      const res = await fetch("/mock_passport_photo.png");
      if (!res.ok) throw new Error("Sample portrait could not be loaded.");
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        setRawImageSrc(reader.result as string);
        setCropperOpen(true);
      };
      reader.readAsDataURL(blob);
    } catch {
      setError("Could not load sample photo. Please upload your own portrait.");
    }
  };

  // Camera capture handlers
  const startCamera = async () => {
    setCameraError("");
    setError("");
    setFallbackState(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera capture requires HTTPS or localhost with browser camera permissions."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(
        "Camera access denied or unavailable. Please upload a photo file instead."
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Capture non-mirrored true orientation (required for passports)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    stopCamera();

    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    setRawImageSrc(dataUrl);
    setCropperOpen(true);
  };

  const handleCropperConfirm = async (
    croppedBase64: string,
    shouldRemoveBg: boolean,
    presetId: string
  ) => {
    setCropperOpen(false);
    setPreview(croppedBase64);
    setFallbackState(null);

    const preset = getPresetById(presetId);
    const recommendedBg = getBackgroundColorById(preset.recommendedBg).hex;

    if (!shouldRemoveBg) {
      setLoading(true);
      try {
        await saveProcessedImage(croppedBase64, {
          presetId,
          bgColorHex: recommendedBg,
        });
        router.push(
          `/preview?preset=${encodeURIComponent(presetId)}&bg=${encodeURIComponent(recommendedBg)}`
        );
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to store image");
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setProcessingStep(0);
    setError("");

    try {
      const resBlob = await fetch(croppedBase64);
      const blob = await resBlob.blob();
      const file = new File([blob], "cropped-portrait.jpg", {
        type: "image/jpeg",
      });

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to remove background");
      }

      await saveProcessedImage(data.image, {
        presetId,
        bgColorHex: recommendedBg,
      });
      router.push(
        `/preview?preset=${encodeURIComponent(presetId)}&bg=${encodeURIComponent(recommendedBg)}`
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Background removal failed.";
      setError(message);
      setFallbackState({ image: croppedBase64, presetId });
    } finally {
      setLoading(false);
    }
  };

  const handleProceedWithCropped = async () => {
    if (!fallbackState) return;
    setLoading(true);
    try {
      const preset = getPresetById(fallbackState.presetId);
      const recommendedBg = getBackgroundColorById(preset.recommendedBg).hex;
      await saveProcessedImage(fallbackState.image, {
        presetId: fallbackState.presetId,
        bgColorHex: recommendedBg,
      });
      router.push(
        `/preview?preset=${encodeURIComponent(fallbackState.presetId)}&bg=${encodeURIComponent(recommendedBg)}`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to store image");
    } finally {
      setLoading(false);
    }
  };

  const currentStep = PROCESSING_STEPS[processingStep];
  const StepIcon = currentStep.icon;

  return (
    <div className="w-full max-w-xl mx-auto">
      {rawImageSrc && (
        <BiometricCropperModal
          isOpen={cropperOpen}
          imageSrc={rawImageSrc}
          onCancel={() => setCropperOpen(false)}
          onConfirm={handleCropperConfirm}
        />
      )}

      <div className="relative">
        <AnimatePresence mode="wait">
          {/* State 1: Active Camera Viewfinder */}
          {cameraActive ? (
            <motion.div
              key="camera-viewfinder"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-900 border border-neutral-700 shadow-2xl p-4 sm:p-6"
            >
              <div className="relative aspect-4/3 w-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />

                {/* Biometric Face Oval Guide */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none flex items-center justify-center"
                >
                  <div className="w-[46%] h-[70%] rounded-full border-2 border-dashed border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.4)] relative">
                    <div className="absolute top-[36%] left-0 right-0 h-px border-t border-white/40" />
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white bg-black/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap">
                      Align face inside oval
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={stopCamera}
                  aria-label="Close camera"
                  className="absolute top-3 right-3 h-10 w-10 inline-flex items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-[11px] text-neutral-400">
                  Preview is mirrored; captured photo saves un-mirrored for compliance.
                </span>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={stopCamera}
                    className="flex-1 sm:flex-none h-11 px-5 rounded-xl border-neutral-700 text-neutral-200 hover:bg-neutral-800 text-xs font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={capturePhoto}
                    className="flex-1 sm:flex-none h-11 px-7 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20"
                  >
                    <Camera className="w-4 h-4 mr-2" aria-hidden="true" />
                    Capture Photo
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : !loading ? (
            /* State 2: Drag & Drop Intake */
            <motion.div
              key="dropzone"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className={`relative rounded-2xl sm:rounded-3xl p-7 sm:p-11 text-center transition-colors duration-200 border-2 border-dashed ${
                isDragOver
                  ? "border-primary bg-primary/5 shadow-inner"
                  : "border-border bg-card hover:border-primary/60"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={onDrop}
            >
              <input
                type="file"
                className="sr-only"
                ref={fileInputRef}
                aria-label="Upload portrait image file"
                accept="image/png, image/jpeg, image/webp"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFile(e.target.files[0]);
                  }
                  e.target.value = "";
                }}
              />

              <div className="flex flex-col items-center justify-center space-y-5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Select portrait image from device"
                  className={`p-5 rounded-2xl transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isDragOver
                      ? "bg-primary/15 scale-105 text-primary"
                      : "bg-muted text-muted-foreground hover:text-primary hover:scale-105"
                  }`}
                >
                  <Upload className="w-9 h-9" aria-hidden="true" />
                </button>

                <div className="space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-bold text-foreground">
                    {isDragOver
                      ? "Drop portrait to crop"
                      : "Drop your portrait photo here"}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                    JPG, PNG, or WEBP up to 20&nbsp;MB &bull; Or press{" "}
                    <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-muted border border-border rounded">
                      Ctrl+V
                    </kbd>{" "}
                    to paste
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5 w-full">
                  <Button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-11 px-5 rounded-xl text-xs font-semibold"
                  >
                    Browse Files
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={startCamera}
                    className="h-11 px-5 rounded-xl text-xs font-semibold"
                  >
                    <Camera
                      className="w-4 h-4 mr-2 text-primary"
                      aria-hidden="true"
                    />
                    Take Selfie
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleUseSamplePortrait}
                    className="h-11 px-4 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    <UserCheck
                      className="w-4 h-4 mr-1.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    Try Sample Portrait
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* State 3: Processing Overlay */
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              aria-live="polite"
              className="relative rounded-2xl sm:rounded-3xl p-8 sm:p-12 bg-card border border-border shadow-lg overflow-hidden"
            >
              <div className="flex flex-col items-center space-y-6">
                <div className="relative">
                  <motion.div
                    className="absolute -inset-3 rounded-full border-2 border-transparent border-t-blue-500 border-r-blue-300"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-muted ring-4 ring-background shadow-xl relative">
                    {preview ? (
                      <Image
                        src={preview}
                        alt="Cropped portrait preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon
                          className="w-8 h-8 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-center space-y-3 min-h-[72px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={processingStep}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-center justify-center gap-2.5 text-primary"
                    >
                      <StepIcon className="w-5 h-5" aria-hidden="true" />
                      <span className="text-base font-semibold">
                        {currentStep.text}
                      </span>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex items-center justify-center gap-2">
                    {PROCESSING_STEPS.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                          i <= processingStep
                            ? "bg-primary w-6"
                            : "bg-muted w-1.5"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs font-medium text-muted-foreground">
                  Processing high-precision portrait in HD…
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Camera Error Message */}
      <AnimatePresence>
        {cameraError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-4 p-3.5 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl flex items-center justify-between gap-3"
          >
            <span>{cameraError}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={startCamera}
              className="h-9 px-3 text-xs shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              Retry
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error + Smart Fallback */}
      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-5 p-4 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-2xl space-y-3"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-red-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="font-medium">{error}</p>
            </div>

            {fallbackState && (
              <div className="pt-3 border-t border-red-200/70 dark:border-red-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-foreground/80">
                  Your portrait is already cropped and aligned. Continue directly
                  to preview &amp; print sheets without AI background removal.
                </span>
                <Button
                  type="button"
                  onClick={handleProceedWithCropped}
                  className="w-full sm:w-auto h-10 px-4 rounded-xl text-xs font-bold shrink-0"
                >
                  Continue with Cropped Photo
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
