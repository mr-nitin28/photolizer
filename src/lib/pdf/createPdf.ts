import { PDFDocument } from "pdf-lib";
import { mmToPt, PRINT_DPI } from "@/lib/layout/layoutMath";

export interface CreatePdfOptions {
  paperWidthMm?: number;
  paperHeightMm?: number;
  isA4?: boolean;
}

export async function createPdf(
  layoutImageBuffer: Buffer,
  options: CreatePdfOptions | boolean = true
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();

  let image;
  try {
    image = await pdfDoc.embedPng(layoutImageBuffer);
  } catch {
    image = await pdfDoc.embedJpg(layoutImageBuffer);
  }

  let pageWidthPt: number;
  let pageHeightPt: number;

  if (typeof options === "boolean") {
    if (options) {
      pageWidthPt = mmToPt(210);
      pageHeightPt = mmToPt(297);
    } else {
      const { width, height } = image.scale(72 / PRINT_DPI);
      pageWidthPt = width;
      pageHeightPt = height;
    }
  } else if (
    typeof options.paperWidthMm === "number" &&
    options.paperWidthMm > 0 &&
    typeof options.paperHeightMm === "number" &&
    options.paperHeightMm > 0
  ) {
    pageWidthPt = mmToPt(options.paperWidthMm);
    pageHeightPt = mmToPt(options.paperHeightMm);
  } else if (options.isA4) {
    pageWidthPt = mmToPt(210);
    pageHeightPt = mmToPt(297);
  } else {
    // Single-photo fallback: preserve natural aspect ratio at 300 DPI physical scale
    const { width, height } = image.scale(72 / PRINT_DPI);
    pageWidthPt = width;
    pageHeightPt = height;
  }

  const page = pdfDoc.addPage([pageWidthPt, pageHeightPt]);
  page.drawImage(image, {
    x: 0,
    y: 0,
    width: pageWidthPt,
    height: pageHeightPt,
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
