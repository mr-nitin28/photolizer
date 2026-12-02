export interface BiometricGuideSpec {
  /** Minimum recommended head height (chin to crown) as % of photo height */
  headMinPct: number;
  /** Maximum recommended head height (chin to crown) as % of photo height */
  headMaxPct: number;
  /** Target crown position from top edge as % of photo height */
  crownTopPct: number;
  /** Target eye-level line from top edge as % of photo height */
  eyeTopPct: number;
  /** Target chin bottom line from top edge as % of photo height */
  chinBottomPct: number;
  /** Concise compliance range label displayed inside the cropper */
  ruleLabel: string;
}

export interface DigitalPortalSpec {
  widthPx: number;
  heightPx: number;
  maxKb: number;
  minKb?: number;
  label: string;
}

export interface DocumentPreset {
  id: string;
  name: string;
  country: string;
  document: string;
  widthMm: number;
  heightMm: number;
  recommendedBg: "white" | "off-white" | "blue" | "red" | "light-gray";
  aspectRatio: string;
  flagEmoji: string;
  notes?: string;
  biometric: BiometricGuideSpec;
  digitalSpec: DigitalPortalSpec;
}

export interface PaperSizeConfig {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  description: string;
  isPopular?: boolean;
}

export const PAPER_SIZES: PaperSizeConfig[] = [
  {
    id: "4x6",
    name: "4 × 6 in (10 × 15 cm)",
    widthMm: 101.6,
    heightMm: 152.4,
    description: "Standard photo paper (Best for home inkjet & pharmacy kiosks)",
    isPopular: true,
  },
  {
    id: "5x7",
    name: "5 × 7 in (13 × 18 cm)",
    widthMm: 127.0,
    heightMm: 177.8,
    description: "Medium studio photo card",
  },
  {
    id: "a4",
    name: "A4 (210 × 297 mm)",
    widthMm: 210.0,
    heightMm: 297.0,
    description: "Standard international document sheet",
  },
  {
    id: "letter",
    name: "US Letter (8.5 × 11 in)",
    widthMm: 215.9,
    heightMm: 279.4,
    description: "North American office standard sheet",
  },
];

export const COUNTRY_PRESETS: DocumentPreset[] = [
  {
    id: "us-passport",
    name: "US Passport & Visa (2×2 in)",
    country: "United States",
    document: "Passport, Visa, Green Card",
    widthMm: 50.8,
    heightMm: 50.8,
    recommendedBg: "white",
    aspectRatio: "1:1",
    flagEmoji: "🇺🇸",
    notes: "Strict 2×2 in square. Head 50%–69% of height (25–35 mm) from chin to crown.",
    biometric: {
      headMinPct: 50,
      headMaxPct: 69,
      crownTopPct: 12,
      eyeTopPct: 38,
      chinBottomPct: 72,
      ruleLabel: "Head 50–69% • Eyes 56–69% from bottom",
    },
    digitalSpec: {
      widthPx: 600,
      heightPx: 600,
      maxKb: 240,
      label: "US DS-160 / Travel.State.Gov (600×600 px, ≤ 240 KB)",
    },
  },
  {
    id: "uk-passport",
    name: "UK Passport (35×45 mm)",
    country: "United Kingdom",
    document: "HMPO Passport & Driving Licence",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "off-white",
    aspectRatio: "35:45",
    flagEmoji: "🇬🇧",
    notes: "Light cream or neutral grey required. Head 29–34 mm (64%–76% of height).",
    biometric: {
      headMinPct: 64,
      headMaxPct: 76,
      crownTopPct: 10,
      eyeTopPct: 43,
      chinBottomPct: 80,
      ruleLabel: "Head 29–34 mm (64–76%)",
    },
    digitalSpec: {
      widthPx: 600,
      heightPx: 750,
      maxKb: 10000,
      minKb: 50,
      label: "HMPO Digital Portal (600×750 px, 50 KB–10 MB)",
    },
  },
  {
    id: "schengen-visa",
    name: "Schengen Visa (35×45 mm)",
    country: "European Union",
    document: "Schengen Visa / EU Residency",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "light-gray",
    aspectRatio: "35:45",
    flagEmoji: "🇪🇺",
    notes: "Neutral light grey or off-white backdrop. Face 70%–80% (32–36 mm) of height.",
    biometric: {
      headMinPct: 70,
      headMaxPct: 80,
      crownTopPct: 8,
      eyeTopPct: 42,
      chinBottomPct: 82,
      ruleLabel: "ICAO Head 70–80% (32–36 mm)",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 531,
      maxKb: 500,
      label: "EU Digital Visa (413×531 px @ 300 DPI, ≤ 500 KB)",
    },
  },
  {
    id: "in-passport",
    name: "India Passport (35×45 mm)",
    country: "India",
    document: "Passport & OCI Card",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "white",
    aspectRatio: "35:45",
    flagEmoji: "🇮🇳",
    notes: "Plain white background, zero shadows. Both ears visible; 70%–80% face coverage.",
    biometric: {
      headMinPct: 70,
      headMaxPct: 80,
      crownTopPct: 8,
      eyeTopPct: 42,
      chinBottomPct: 82,
      ruleLabel: "Head 70–80% • Both ears visible",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 531,
      maxKb: 100,
      minKb: 20,
      label: "Indian Visa / Seva Portal (413×531 px, 20–100 KB)",
    },
  },
  {
    id: "in-pan",
    name: "India PAN Card (25×35 mm)",
    country: "India",
    document: "PAN Card / Govt ID",
    widthMm: 25,
    heightMm: 35,
    recommendedBg: "white",
    aspectRatio: "25:35",
    flagEmoji: "🇮🇳",
    notes: "Standard 2.5 × 3.5 cm portrait on crisp white backdrop.",
    biometric: {
      headMinPct: 62,
      headMaxPct: 75,
      crownTopPct: 10,
      eyeTopPct: 42,
      chinBottomPct: 78,
      ruleLabel: "Head 62–75% centered",
    },
    digitalSpec: {
      widthPx: 213,
      heightPx: 213,
      maxKb: 30,
      label: "NSDL / UTIITSL Digital PAN (213×213 px, ≤ 30 KB)",
    },
  },
  {
    id: "ca-passport",
    name: "Canada Passport (50×70 mm)",
    country: "Canada",
    document: "Passport & Citizenship",
    widthMm: 50,
    heightMm: 70,
    recommendedBg: "white",
    aspectRatio: "5:7",
    flagEmoji: "🇨🇦",
    notes: "50×70 mm card. Head MUST be 31–36 mm (44%–51% of height) from chin to crown.",
    biometric: {
      headMinPct: 44,
      headMaxPct: 51,
      crownTopPct: 14,
      eyeTopPct: 37,
      chinBottomPct: 62,
      ruleLabel: "Strict Head 31–36 mm (44–51%)",
    },
    digitalSpec: {
      widthPx: 591,
      heightPx: 827,
      maxKb: 4000,
      minKb: 60,
      label: "IRCC Digital Portrait (591×827 px, ≤ 4 MB)",
    },
  },
  {
    id: "au-passport",
    name: "Australia Passport (35×45 mm)",
    country: "Australia",
    document: "Australian Passport",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "light-gray",
    aspectRatio: "35:45",
    flagEmoji: "🇦🇺",
    notes: "Plain white or neutral light grey backdrop. Head 32–36 mm (71%–80%).",
    biometric: {
      headMinPct: 71,
      headMaxPct: 80,
      crownTopPct: 8,
      eyeTopPct: 42,
      chinBottomPct: 82,
      ruleLabel: "Head 32–36 mm (71–80%)",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 531,
      maxKb: 500,
      label: "Australian Digital Passport (413×531 px, ≤ 500 KB)",
    },
  },
  {
    id: "cn-passport",
    name: "China Passport (33×48 mm)",
    country: "China",
    document: "Passport & Entry Visa",
    widthMm: 33,
    heightMm: 48,
    recommendedBg: "white",
    aspectRatio: "33:48",
    flagEmoji: "🇨🇳",
    notes: "33×48 mm with pure white background. Head width 15–22 mm, height 28–33 mm.",
    biometric: {
      headMinPct: 58,
      headMaxPct: 69,
      crownTopPct: 9,
      eyeTopPct: 38,
      chinBottomPct: 72,
      ruleLabel: "Head 28–33 mm (58–69%)",
    },
    digitalSpec: {
      widthPx: 390,
      heightPx: 567,
      maxKb: 120,
      minKb: 40,
      label: "China Consular Portal (390×567 px, 40–120 KB)",
    },
  },
  {
    id: "jp-passport",
    name: "Japan Passport (35×45 mm)",
    country: "Japan",
    document: "Passport & Residence Card",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "white",
    aspectRatio: "35:45",
    flagEmoji: "🇯🇵",
    notes: "35×45 mm plain light background. Head height 32–36 mm (71%–80%).",
    biometric: {
      headMinPct: 71,
      headMaxPct: 80,
      crownTopPct: 9,
      eyeTopPct: 42,
      chinBottomPct: 82,
      ruleLabel: "Head 32–36 mm (71–80%)",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 531,
      maxKb: 500,
      label: "Japan e-Passport (413×531 px, ≤ 500 KB)",
    },
  },
  {
    id: "my-passport",
    name: "Malaysia Passport (35×50 mm)",
    country: "Malaysia",
    document: "Passport & Visa",
    widthMm: 35,
    heightMm: 50,
    recommendedBg: "blue",
    aspectRatio: "7:10",
    flagEmoji: "🇲🇾",
    notes: "Light sky-blue backdrop required for standard Malaysian passport.",
    biometric: {
      headMinPct: 50,
      headMaxPct: 60,
      crownTopPct: 12,
      eyeTopPct: 39,
      chinBottomPct: 69,
      ruleLabel: "Head 25–30 mm (50–60%)",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 591,
      maxKb: 500,
      label: "MyOnlinePassport (413×591 px, ≤ 500 KB)",
    },
  },
  {
    id: "id-passport",
    name: "Indonesia Passport (35×45 mm)",
    country: "Indonesia",
    document: "Passport & KTP ID",
    widthMm: 35,
    heightMm: 45,
    recommendedBg: "red",
    aspectRatio: "35:45",
    flagEmoji: "🇮🇩",
    notes: "Consular red (even birth years) or sky blue (odd birth years).",
    biometric: {
      headMinPct: 68,
      headMaxPct: 78,
      crownTopPct: 10,
      eyeTopPct: 42,
      chinBottomPct: 80,
      ruleLabel: "Head 68–78% centered",
    },
    digitalSpec: {
      widthPx: 413,
      heightPx: 531,
      maxKb: 500,
      label: "Indonesia e-Visa / KTP (413×531 px, ≤ 500 KB)",
    },
  },
];

export interface BackgroundColorOption {
  id: string;
  name: string;
  color: string;
  hex: string;
  borderClass: string;
}

export const BACKGROUND_COLORS: BackgroundColorOption[] = [
  {
    id: "white",
    name: "Pure White",
    color: "#FFFFFF",
    hex: "#ffffff",
    borderClass: "border-neutral-300 dark:border-neutral-600",
  },
  {
    id: "off-white",
    name: "Off-White / Cream (UK HMPO)",
    color: "#F7F6F2",
    hex: "#f7f6f2",
    borderClass: "border-neutral-300 dark:border-neutral-600",
  },
  {
    id: "light-gray",
    name: "Neutral Light Grey (Schengen / AU)",
    color: "#E6E6E6",
    hex: "#e6e6e6",
    borderClass: "border-neutral-300 dark:border-neutral-600",
  },
  {
    id: "blue",
    name: "Consular Sky Blue (MY / ID)",
    color: "#2B82D9",
    hex: "#2b82d9",
    borderClass: "border-blue-500",
  },
  {
    id: "red",
    name: "Consular Red (ID Even Years)",
    color: "#CC181E",
    hex: "#cc181e",
    borderClass: "border-red-500",
  },
  {
    id: "transparent",
    name: "Transparent PNG",
    color: "transparent",
    hex: "transparent",
    borderClass: "border-dashed border-neutral-400",
  },
];

export function getPresetById(id: string): DocumentPreset {
  return COUNTRY_PRESETS.find((p) => p.id === id) ?? COUNTRY_PRESETS[0];
}

export function getBackgroundColorById(
  id: DocumentPreset["recommendedBg"]
): BackgroundColorOption {
  return (
    BACKGROUND_COLORS.find((c) => c.id === id) ?? BACKGROUND_COLORS[0]
  );
}
