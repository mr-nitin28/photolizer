"use client";

import {
  Minus,
  Plus,
  Maximize,
  Grid3X3,
  Scissors,
  Move,
  Globe,
  FileSpreadsheet,
  Palette,
  Check,
  RotateCw,
  AlignCenter,
  Ruler,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  COUNTRY_PRESETS,
  PAPER_SIZES,
  BACKGROUND_COLORS,
  getBackgroundColorById,
  getPresetById,
  type PaperSizeConfig,
} from "@/config/countryPresets";
import type {
  CutGuideStyle,
  PaperOrientation,
} from "@/lib/layout/layoutMath";

interface ConfigurationSidebarProps {
  quantity: number;
  setQuantity: (val: number) => void;
  photoWidthMm: number;
  setPhotoWidthMm: (val: number) => void;
  photoHeightMm: number;
  setPhotoHeightMm: (val: number) => void;
  gapMm: number;
  setGapMm: (val: number) => void;
  marginMm: number;
  setMarginMm: (val: number) => void;
  selectedPaper: PaperSizeConfig;
  setSelectedPaper: (paper: PaperSizeConfig) => void;
  orientation: PaperOrientation;
  setOrientation: (orientation: PaperOrientation) => void;
  centerGrid: boolean;
  setCenterGrid: (center: boolean) => void;
  cutGuideStyle: CutGuideStyle;
  setCutGuideStyle: (style: CutGuideStyle) => void;
  includeCalibrationBar: boolean;
  setIncludeCalibrationBar: (val: boolean) => void;
  selectedBgColor: string;
  setSelectedBgColor: (colorHex: string) => void;
  selectedPresetId: string;
  setSelectedPresetId: (id: string) => void;
  disabled: boolean;
  maxFit: number;
  alternateOrientationMaxFit: number;
}

function SliderControl({
  id,
  icon: Icon,
  label,
  hint,
  value,
  unit = "mm",
  min,
  max,
  step = 1,
  disabled,
  onChange,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  hint: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step?: number;
  disabled: boolean;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-3 p-3.5 rounded-xl bg-muted/35 border border-border/70 transition-colors hover:border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-card border border-border text-muted-foreground mt-0.5">
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <div>
            <label
              htmlFor={id}
              className="text-xs font-semibold text-foreground block cursor-pointer"
            >
              {label}
            </label>
            <p className="text-[11px] text-muted-foreground font-medium leading-snug">
              {hint}
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
          {value} {unit}
        </span>
      </div>
      <div className="pt-0.5">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={`${label} (${value} ${unit})`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 bg-border rounded-full cursor-pointer accent-primary disabled:opacity-40 disabled:cursor-not-allowed touch-none"
        />
        <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1 px-0.5">
          <span>
            {min}
            {unit}
          </span>
          <span>
            {max}
            {unit}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ConfigurationSidebar({
  quantity,
  setQuantity,
  photoWidthMm,
  setPhotoWidthMm,
  photoHeightMm,
  setPhotoHeightMm,
  gapMm,
  setGapMm,
  marginMm,
  setMarginMm,
  selectedPaper,
  setSelectedPaper,
  orientation,
  setOrientation,
  centerGrid,
  setCenterGrid,
  cutGuideStyle,
  setCutGuideStyle,
  includeCalibrationBar,
  setIncludeCalibrationBar,
  selectedBgColor,
  setSelectedBgColor,
  selectedPresetId,
  setSelectedPresetId,
  disabled,
  maxFit,
  alternateOrientationMaxFit,
}: ConfigurationSidebarProps) {
  const quantityMax = maxFit > 0 ? maxFit : 1;

  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === "custom") return;

    const preset = getPresetById(presetId);
    setPhotoWidthMm(preset.widthMm);
    setPhotoHeightMm(preset.heightMm);
    const recColor = getBackgroundColorById(preset.recommendedBg);
    setSelectedBgColor(recColor.hex);
  };

  const activePreset = COUNTRY_PRESETS.find((p) => p.id === selectedPresetId);
  const altOrientationLabel =
    orientation === "portrait" ? "Landscape" : "Portrait";
  const showOrientationHint = alternateOrientationMaxFit > maxFit;

  return (
    <div className="space-y-4">
      {/* Document / Country Preset Selector */}
      <div className="space-y-2.5 p-3.5 rounded-xl bg-muted/35 border border-border/70">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-card border border-border text-primary">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <div>
            <label
              htmlFor="sidebar-preset-select"
              className="text-xs font-semibold text-foreground block"
            >
              Document Standard
            </label>
            <p className="text-[11px] text-muted-foreground font-medium">
              Official photo dimensions
            </p>
          </div>
        </div>

        <select
          id="sidebar-preset-select"
          value={selectedPresetId}
          disabled={disabled}
          onChange={(e) => handlePresetSelect(e.target.value)}
          className="w-full text-xs font-semibold bg-card border border-border rounded-lg px-2.5 min-h-[40px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {COUNTRY_PRESETS.map((preset) => (
            <option
              key={preset.id}
              value={preset.id}
              className="bg-card text-foreground"
            >
              {preset.flagEmoji} {preset.name}
            </option>
          ))}
          <option value="custom" className="bg-card text-foreground">
            Custom Dimensions…
          </option>
        </select>

        {activePreset?.notes && (
          <p className="text-[11px] text-primary bg-primary/8 p-2.5 rounded-lg border border-primary/20 leading-relaxed">
            {activePreset.notes}
          </p>
        )}
      </div>

      {/* Paper Sheet Size & Orientation */}
      <div className="space-y-3 p-3.5 rounded-xl bg-muted/35 border border-border/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-card border border-border text-primary">
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">
                Paper &amp; Orientation
              </p>
              <p className="text-[11px] text-muted-foreground font-medium">
                300 DPI sheet format
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Paper size">
          {PAPER_SIZES.map((paper) => {
            const isSelected = selectedPaper.id === paper.id;
            return (
              <button
                key={paper.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => setSelectedPaper(paper)}
                className={`p-2.5 min-h-[52px] rounded-xl text-left transition-colors border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-card border-border text-foreground/85 hover:border-foreground/30"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold truncate">
                    {paper.name.split(" (")[0]}
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  )}
                </div>
                <span className="text-[10px] font-mono text-muted-foreground block truncate mt-0.5">
                  {paper.widthMm}&times;{paper.heightMm} mm
                </span>
              </button>
            );
          })}
        </div>

        {/* Orientation Toggle */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          {(["portrait", "landscape"] as const).map((dir) => {
            const active = orientation === dir;
            return (
              <button
                key={dir}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => setOrientation(dir)}
                className={`h-10 px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <RotateCw
                  className={`w-3.5 h-3.5 ${dir === "landscape" ? "rotate-90" : ""}`}
                  aria-hidden="true"
                />
                {dir === "portrait" ? "Portrait" : "Landscape"}
              </button>
            );
          })}
        </div>

        {showOrientationHint && (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setOrientation(
                orientation === "portrait" ? "landscape" : "portrait"
              )
            }
            className="w-full text-left text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 rounded-lg px-2.5 py-2 transition-colors cursor-pointer"
          >
            Tip: {altOrientationLabel} fits up to {alternateOrientationMaxFit}{" "}
            photos (tap to switch)
          </button>
        )}
      </div>

      {/* Background Color Palette */}
      <div className="space-y-2.5 p-3.5 rounded-xl bg-muted/35 border border-border/70">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-card border border-border text-primary">
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">
              Passport Background
            </p>
            <p className="text-[11px] text-muted-foreground font-medium">
              Consular backdrop color
            </p>
          </div>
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
                disabled={disabled}
                onClick={() => setSelectedBgColor(bg.hex)}
                className={`relative w-10 h-10 rounded-full border-2 transition-transform duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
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

      {/* Quantity Stepper */}
      <div className="space-y-3 p-3.5 rounded-xl bg-muted/35 border border-border/70">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-card border border-border text-muted-foreground mt-0.5">
              <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Quantity</p>
              <p className="text-[11px] text-muted-foreground font-medium">
                Photos placed on sheet
              </p>
            </div>
          </div>
          {maxFit > 0 && (
            <button
              type="button"
              disabled={disabled || quantity === maxFit}
              onClick={() => setQuantity(maxFit)}
              className="text-[11px] font-bold text-primary bg-primary/10 hover:bg-primary/15 disabled:opacity-50 px-2.5 py-1 rounded-md border border-primary/20 transition-colors cursor-pointer"
            >
              Fill Max ({maxFit})
            </button>
          )}
        </div>
        <div className="flex items-center justify-between bg-muted rounded-xl p-1 border border-border">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Decrease photo quantity"
            className="h-10 w-10 shrink-0 rounded-lg"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1 || disabled}
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </Button>

          <div className="overflow-hidden h-7 flex items-center justify-center relative w-16">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={quantity}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="text-lg font-extrabold text-foreground text-center tabular-nums block absolute"
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Increase photo quantity"
            className="h-10 w-10 shrink-0 rounded-lg"
            onClick={() => setQuantity(Math.min(quantityMax, quantity + 1))}
            disabled={quantity >= quantityMax || disabled}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Custom Photo Size */}
      {selectedPresetId === "custom" && (
        <div className="space-y-3">
          <SliderControl
            id="slider-photo-width"
            icon={Maximize}
            label="Photo Width"
            hint="Custom width in mm"
            value={photoWidthMm}
            min={15}
            max={100}
            step={0.5}
            disabled={disabled}
            onChange={setPhotoWidthMm}
          />
          <SliderControl
            id="slider-photo-height"
            icon={Maximize}
            label="Photo Height"
            hint="Custom height in mm"
            value={photoHeightMm}
            min={15}
            max={120}
            step={0.5}
            disabled={disabled}
            onChange={setPhotoHeightMm}
          />
        </div>
      )}

      {/* Spacing & Margins */}
      <SliderControl
        id="slider-gap-mm"
        icon={Scissors}
        label="Gap Spacing"
        hint="Cutter padding between photos"
        value={gapMm}
        min={0}
        max={25}
        step={0.5}
        disabled={disabled}
        onChange={setGapMm}
      />

      <div className="space-y-2">
        <SliderControl
          id="slider-margin-mm"
          icon={Move}
          label="Outer Margin"
          hint="Sheet edge border clearance"
          value={marginMm}
          min={0}
          max={30}
          step={0.5}
          disabled={disabled}
          onChange={setMarginMm}
        />
        {marginMm < 3 && (
          <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Margins below 3&nbsp;mm require Borderless printing on most home
              printers.
            </span>
          </p>
        )}
      </div>

      {/* Cut Guides, Centering & Scale Calibration */}
      <div className="space-y-3 p-3.5 rounded-xl bg-muted/35 border border-border/70">
        <p className="text-xs font-semibold text-foreground">
          Guides &amp; Alignment
        </p>

        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Cutting guide style">
          {(
            [
              { id: "corner", label: "Corner" },
              { id: "dashed", label: "Dashed" },
              { id: "none", label: "None" },
            ] as const
          ).map((style) => {
            const active = cutGuideStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => setCutGuideStyle(style.id)}
                className={`h-9 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-2 min-h-[36px] text-xs font-medium text-foreground cursor-pointer select-none">
          <span className="inline-flex items-center gap-2">
            <AlignCenter className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            Center grid on sheet
          </span>
          <input
            type="checkbox"
            checked={centerGrid}
            disabled={disabled}
            onChange={(e) => setCenterGrid(e.target.checked)}
            className="w-4 h-4 accent-primary cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-2 min-h-[36px] text-xs font-medium text-foreground cursor-pointer select-none">
          <span className="inline-flex items-center gap-2">
            <Ruler className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            Include 20&nbsp;mm scale check bar
          </span>
          <input
            type="checkbox"
            checked={includeCalibrationBar}
            disabled={disabled}
            onChange={(e) => setIncludeCalibrationBar(e.target.checked)}
            className="w-4 h-4 accent-primary cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
