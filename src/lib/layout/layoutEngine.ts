import {
  calculateLayoutMetrics,
  mmToPx,
  PRINT_DPI,
  type CutGuideStyle,
  type PaperOrientation,
} from "./layoutMath";

export class LayoutValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LayoutValidationError";
  }
}

export interface GenerateLayoutProps {
  images: Buffer[];
  quantity: number;
  photoWidthMm: number;
  photoHeightMm: number;
  gapMm: number;
  marginMm: number;
  paperWidthMm?: number;
  paperHeightMm?: number;
  orientation?: PaperOrientation;
  centerGrid?: boolean;
  cutGuideStyle?: CutGuideStyle;
  includeCalibrationBar?: boolean;
  backgroundColorHex?: string;
}

export interface LayoutResult {
  buffer: Buffer;
  maxFit: number;
  actualCount: number;
  cols: number;
  rows: number;
  paperWidthMm: number;
  paperHeightMm: number;
}

export function parseRgbaColor(hex: string): {
  r: number;
  g: number;
  b: number;
  alpha: number;
} {
  const normalized = hex.trim().toLowerCase();
  if (normalized === "transparent") {
    return { r: 255, g: 255, b: 255, alpha: 0 };
  }
  const clean = normalized.replace("#", "");
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return {
      r: parseInt(clean.substring(0, 2), 16),
      g: parseInt(clean.substring(2, 4), 16),
      b: parseInt(clean.substring(4, 6), 16),
      alpha: 1,
    };
  }
  return { r: 255, g: 255, b: 255, alpha: 1 };
}

/**
 * Composites a single portrait buffer onto a solid/transparent background card
 * sized to exact 300 DPI millimeter dimensions.
 */
export async function renderSinglePhotoBuffer(
  imageBuffer: Buffer,
  photoWidthMm: number,
  photoHeightMm: number,
  backgroundColorHex: string = "#ffffff"
): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const photoWidthPx = mmToPx(photoWidthMm, PRINT_DPI);
  const photoHeightPx = mmToPx(photoHeightMm, PRINT_DPI);
  const bg = parseRgbaColor(backgroundColorHex);

  const cardBase = sharp({
    create: {
      width: photoWidthPx,
      height: photoHeightPx,
      channels: 4,
      background: bg,
    },
  });

  const resizedCutout = await sharp(imageBuffer)
    .resize(photoWidthPx, photoHeightPx, {
      fit: "cover",
      position: "centre",
    })
    .png()
    .toBuffer();

  return await cardBase
    .composite([{ input: resizedCutout, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

export async function generateLayout({
  images,
  quantity,
  photoWidthMm,
  photoHeightMm,
  gapMm,
  marginMm,
  paperWidthMm = 210,
  paperHeightMm = 297,
  orientation = "portrait",
  centerGrid = true,
  cutGuideStyle = "corner",
  includeCalibrationBar = true,
  backgroundColorHex = "#ffffff",
}: GenerateLayoutProps): Promise<LayoutResult> {
  const sharp = (await import("sharp")).default;

  const metrics = calculateLayoutMetrics({
    paperWidthMm,
    paperHeightMm,
    orientation,
    photoWidthMm,
    photoHeightMm,
    gapMm,
    marginMm,
    quantity,
    centerGrid,
  });

  if (metrics.isOverflowing) {
    throw new LayoutValidationError(
      "Photo size plus margins exceeds the selected paper sheet dimensions."
    );
  }

  const sheetWidthPx = mmToPx(metrics.sheetWidthMm, PRINT_DPI);
  const sheetHeightPx = mmToPx(metrics.sheetHeightMm, PRINT_DPI);
  const photoWidthPx = mmToPx(photoWidthMm, PRINT_DPI);
  const photoHeightPx = mmToPx(photoHeightMm, PRINT_DPI);

  const sheetCanvas = sharp({
    create: {
      width: sheetWidthPx,
      height: sheetHeightPx,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  });

  let singlePhotoBuffer: Buffer = Buffer.alloc(0);
  if (images.length > 0 && images[0].length > 0) {
    singlePhotoBuffer = await renderSinglePhotoBuffer(
      images[0],
      photoWidthMm,
      photoHeightMm,
      backgroundColorHex
    );
  }

  const composites: { input: Buffer; top: number; left: number }[] = [];

  // Dashed border overlay sized to photo bounds
  const dashedBorderSvg =
    cutGuideStyle === "dashed"
      ? Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${photoWidthPx}" height="${photoHeightPx}"><rect x="1" y="1" width="${Math.max(1, photoWidthPx - 2)}" height="${Math.max(1, photoHeightPx - 2)}" fill="none" stroke="#9ca3af" stroke-width="2" stroke-dasharray="14,8" /></svg>`
        )
      : null;

  // Corner crop mark overlay drawn cleanly around each photo cell (+16px bleed pad)
  const tickPad = 18;
  const tickLen = 18;
  const cornerMarksSvg =
    cutGuideStyle === "corner"
      ? Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${photoWidthPx + tickPad * 2}" height="${photoHeightPx + tickPad * 2}">
            <g stroke="#52525b" stroke-width="2" fill="none" stroke-linecap="square">
              <path d="M 0 ${tickPad} H ${tickLen} M ${tickPad} 0 V ${tickLen}" />
              <path d="M ${photoWidthPx + tickPad * 2} ${tickPad} H ${photoWidthPx + tickPad * 2 - tickLen} M ${photoWidthPx + tickPad} 0 V ${tickLen}" />
              <path d="M 0 ${photoHeightPx + tickPad} H ${tickLen} M ${tickPad} ${photoHeightPx + tickPad * 2} V ${photoHeightPx + tickPad * 2 - tickLen}" />
              <path d="M ${photoWidthPx + tickPad * 2} ${photoHeightPx + tickPad} H ${photoWidthPx + tickPad * 2 - tickLen} M ${photoWidthPx + tickPad} ${photoHeightPx + tickPad * 2} V ${photoHeightPx + tickPad * 2 - tickLen}" />
            </g>
          </svg>`
        )
      : null;

  for (const cell of metrics.cells) {
    const left = mmToPx(cell.leftMm, PRINT_DPI);
    const top = mmToPx(cell.topMm, PRINT_DPI);

    if (singlePhotoBuffer.length > 0) {
      composites.push({ input: singlePhotoBuffer, top, left });
    }
    if (dashedBorderSvg) {
      composites.push({ input: dashedBorderSvg, top, left });
    }
    if (cornerMarksSvg) {
      const markLeft = Math.max(0, left - tickPad);
      const markTop = Math.max(0, top - tickPad);
      // Only attach corner marks if padded overlay fits within sheet bounds
      if (
        markLeft + photoWidthPx + tickPad * 2 <= sheetWidthPx &&
        markTop + photoHeightPx + tickPad * 2 <= sheetHeightPx
      ) {
        composites.push({
          input: cornerMarksSvg,
          top: markTop,
          left: markLeft,
        });
      }
    }
  }

  // Add physical 20mm calibration bar if bottom/top margin allows without touching photos
  if (includeCalibrationBar && metrics.cells.length > 0) {
    const lowestBottomMm =
      metrics.offsetYMm + metrics.gridHeightMm;
    const remainingBottomPx = sheetHeightPx - mmToPx(lowestBottomMm, PRINT_DPI);
    const calBarPx = mmToPx(20, PRINT_DPI); // exact 20 mm bar at 300 DPI (~236 px)
    const calSvgW = calBarPx + 240;
    const calSvgH = 38;

    if (remainingBottomPx >= calSvgH + 14 && sheetWidthPx >= calSvgW + 20) {
      const calSvg = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${calSvgW}" height="${calSvgH}">
          <g fill="none" stroke="#52525b" stroke-width="2">
            <line x1="8" y1="10" x2="8" y2="24" />
            <line x1="${8 + calBarPx}" y1="10" x2="${8 + calBarPx}" y2="24" />
            <line x1="8" y1="17" x2="${8 + calBarPx}" y2="17" />
          </g>
          <text x="${18 + calBarPx}" y="22" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525b">20 mm (100% Scale Check)</text>
        </svg>`
      );
      composites.push({
        input: calSvg,
        left: Math.max(12, Math.round((sheetWidthPx - calSvgW) / 2)),
        top: sheetHeightPx - calSvgH - 10,
      });
    }
  }

  const buffer = await sheetCanvas
    .composite(composites)
    .png({ compressionLevel: 1 })
    .toBuffer();

  return {
    buffer,
    maxFit: metrics.maxFit,
    actualCount: metrics.actualCount,
    cols: metrics.cols,
    rows: metrics.rows,
    paperWidthMm: metrics.sheetWidthMm,
    paperHeightMm: metrics.sheetHeightMm,
  };
}
