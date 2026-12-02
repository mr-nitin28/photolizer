export type PaperOrientation = "portrait" | "landscape";
export type CutGuideStyle = "corner" | "dashed" | "none";

export interface LayoutMetricsInput {
  paperWidthMm: number;
  paperHeightMm: number;
  orientation?: PaperOrientation;
  photoWidthMm: number;
  photoHeightMm: number;
  gapMm: number;
  marginMm: number;
  quantity: number;
  centerGrid?: boolean;
}

export interface CellPlacement {
  index: number;
  col: number;
  row: number;
  leftMm: number;
  topMm: number;
}

export interface LayoutMetricsResult {
  sheetWidthMm: number;
  sheetHeightMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  cols: number;
  rows: number;
  maxFit: number;
  actualCount: number;
  gridWidthMm: number;
  gridHeightMm: number;
  offsetXMm: number;
  offsetYMm: number;
  isOverflowing: boolean;
  hasTightMargin: boolean;
  alternateOrientationMaxFit: number;
  cells: CellPlacement[];
}

export const PRINT_DPI = 300;
export const MM_PER_INCH = 25.4;
export const PT_PER_INCH = 72;

export function mmToPx(mm: number, dpi: number = PRINT_DPI): number {
  return Math.round((mm / MM_PER_INCH) * dpi);
}

export function mmToPt(mm: number): number {
  return mm * (PT_PER_INCH / MM_PER_INCH);
}

export function getOrientedPaperDimensions(
  paperWidthMm: number,
  paperHeightMm: number,
  orientation: PaperOrientation = "portrait"
): { sheetWidthMm: number; sheetHeightMm: number } {
  const shortSide = Math.min(paperWidthMm, paperHeightMm);
  const longSide = Math.max(paperWidthMm, paperHeightMm);
  return orientation === "landscape"
    ? { sheetWidthMm: longSide, sheetHeightMm: shortSide }
    : { sheetWidthMm: shortSide, sheetHeightMm: longSide };
}

function computeRawCapacity(
  sheetWidthMm: number,
  sheetHeightMm: number,
  photoWidthMm: number,
  photoHeightMm: number,
  gapMm: number,
  marginMm: number
) {
  const printableW = sheetWidthMm - 2 * marginMm;
  const printableH = sheetHeightMm - 2 * marginMm;
  if (
    photoWidthMm <= 0 ||
    photoHeightMm <= 0 ||
    printableW < photoWidthMm ||
    printableH < photoHeightMm
  ) {
    return { cols: 0, rows: 0, maxFit: 0, printableW, printableH };
  }
  const cols = Math.floor((printableW + gapMm) / (photoWidthMm + gapMm));
  const rows = Math.floor((printableH + gapMm) / (photoHeightMm + gapMm));
  return { cols, rows, maxFit: cols * rows, printableW, printableH };
}

/**
 * Single source of truth for millimeter sheet layout calculations shared
 * between client PreviewCanvas and server-side Sharp tiling.
 */
export function calculateLayoutMetrics({
  paperWidthMm,
  paperHeightMm,
  orientation = "portrait",
  photoWidthMm,
  photoHeightMm,
  gapMm,
  marginMm,
  quantity,
  centerGrid = true,
}: LayoutMetricsInput): LayoutMetricsResult {
  const safeGap = Math.max(0, gapMm);
  const safeMargin = Math.max(0, marginMm);

  const { sheetWidthMm, sheetHeightMm } = getOrientedPaperDimensions(
    paperWidthMm,
    paperHeightMm,
    orientation
  );

  const primary = computeRawCapacity(
    sheetWidthMm,
    sheetHeightMm,
    photoWidthMm,
    photoHeightMm,
    safeGap,
    safeMargin
  );

  const alternateOrientation: PaperOrientation =
    orientation === "portrait" ? "landscape" : "portrait";
  const altDims = getOrientedPaperDimensions(
    paperWidthMm,
    paperHeightMm,
    alternateOrientation
  );
  const alternate = computeRawCapacity(
    altDims.sheetWidthMm,
    altDims.sheetHeightMm,
    photoWidthMm,
    photoHeightMm,
    safeGap,
    safeMargin
  );

  const isOverflowing = primary.maxFit === 0;
  const actualCount = isOverflowing
    ? 0
    : Math.max(0, Math.min(Math.floor(quantity), primary.maxFit));

  const usedCols = actualCount > 0 ? Math.min(actualCount, primary.cols) : 0;
  const usedRows =
    actualCount > 0 ? Math.ceil(actualCount / primary.cols) : 0;

  const gridWidthMm =
    usedCols > 0 ? usedCols * photoWidthMm + (usedCols - 1) * safeGap : 0;
  const gridHeightMm =
    usedRows > 0 ? usedRows * photoHeightMm + (usedRows - 1) * safeGap : 0;

  const offsetXMm =
    centerGrid && gridWidthMm > 0
      ? Math.max(safeMargin, (sheetWidthMm - gridWidthMm) / 2)
      : safeMargin;
  const offsetYMm =
    centerGrid && gridHeightMm > 0
      ? Math.max(safeMargin, (sheetHeightMm - gridHeightMm) / 2)
      : safeMargin;

  const cells: CellPlacement[] = [];
  for (let i = 0; i < actualCount; i++) {
    const col = i % primary.cols;
    const row = Math.floor(i / primary.cols);
    cells.push({
      index: i,
      col,
      row,
      leftMm: offsetXMm + col * (photoWidthMm + safeGap),
      topMm: offsetYMm + row * (photoHeightMm + safeGap),
    });
  }

  return {
    sheetWidthMm,
    sheetHeightMm,
    printableWidthMm: Math.max(0, primary.printableW),
    printableHeightMm: Math.max(0, primary.printableH),
    cols: primary.cols,
    rows: primary.rows,
    maxFit: primary.maxFit,
    actualCount,
    gridWidthMm,
    gridHeightMm,
    offsetXMm,
    offsetYMm,
    isOverflowing,
    hasTightMargin: safeMargin < 3,
    alternateOrientationMaxFit: alternate.maxFit,
    cells,
  };
}
