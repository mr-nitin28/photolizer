import { NextResponse } from "next/server";
import {
  generateLayout,
  LayoutValidationError,
  renderSinglePhotoBuffer,
} from "@/lib/layout/layoutEngine";
import { getOrientedPaperDimensions } from "@/lib/layout/layoutMath";
import { createPdf } from "@/lib/pdf/createPdf";

const HEX_COLOR_RE = /^(transparent|#[0-9a-f]{6})$/i;

function isValidNumber(val: unknown, min: number, max: number): val is number {
  return typeof val === "number" && Number.isFinite(val) && val >= min && val <= max;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      layoutBase64,
      isA4 = false,
      imageBase64,
      quantity,
      photoWidthMm,
      photoHeightMm,
      gapMm,
      marginMm,
      paperWidthMm,
      paperHeightMm,
      orientation = "portrait",
      centerGrid = true,
      cutGuideStyle = "corner",
      includeCalibrationBar = true,
      backgroundColorHex = "#ffffff",
    } = body ?? {};

    const safeBg = HEX_COLOR_RE.test(String(backgroundColorHex))
      ? String(backgroundColorHex)
      : "#ffffff";

    let layoutBuffer: Buffer;
    let resolvedPaperWidthMm: number | undefined;
    let resolvedPaperHeightMm: number | undefined;

    if (typeof imageBase64 === "string" && imageBase64.length > 0) {
      const q = Number(quantity ?? 1);
      const pw = Number(photoWidthMm ?? 35);
      const ph = Number(photoHeightMm ?? 45);
      const gap = Number(gapMm ?? 4);
      const margin = Number(marginMm ?? 5);
      const sheetW = paperWidthMm !== undefined ? Number(paperWidthMm) : 210;
      const sheetH = paperHeightMm !== undefined ? Number(paperHeightMm) : 297;

      if (
        !isValidNumber(q, 1, 200) ||
        !isValidNumber(pw, 10, 200) ||
        !isValidNumber(ph, 10, 250) ||
        !isValidNumber(gap, 0, 50) ||
        !isValidNumber(margin, 0, 80) ||
        !isValidNumber(sheetW, 50, 500) ||
        !isValidNumber(sheetH, 50, 500)
      ) {
        return NextResponse.json(
          { success: false, error: "Invalid layout dimensions or quantity parameters." },
          { status: 400 }
        );
      }

      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      const imageBuffer = Buffer.from(base64Data, "base64");

      const safeOrientation =
        orientation === "landscape" ? "landscape" : "portrait";
      const safeCutStyle =
        cutGuideStyle === "dashed" || cutGuideStyle === "none"
          ? cutGuideStyle
          : "corner";

      const result = await generateLayout({
        images: [imageBuffer],
        quantity: q,
        photoWidthMm: pw,
        photoHeightMm: ph,
        gapMm: gap,
        marginMm: margin,
        paperWidthMm: sheetW,
        paperHeightMm: sheetH,
        orientation: safeOrientation,
        centerGrid: Boolean(centerGrid),
        cutGuideStyle: safeCutStyle,
        includeCalibrationBar: Boolean(includeCalibrationBar),
        backgroundColorHex: safeBg,
      });

      layoutBuffer = result.buffer;
      const oriented = getOrientedPaperDimensions(
        sheetW,
        sheetH,
        safeOrientation
      );
      resolvedPaperWidthMm = oriented.sheetWidthMm;
      resolvedPaperHeightMm = oriented.sheetHeightMm;
    } else if (typeof layoutBase64 === "string" && layoutBase64.length > 0) {
      const base64Data = layoutBase64.replace(/^data:image\/\w+;base64,/, "");
      const rawBuffer = Buffer.from(base64Data, "base64");

      // Single-photo PDF export: apply chosen background & exact photo mm size if provided
      const singleW = Number(photoWidthMm);
      const singleH = Number(photoHeightMm);
      if (isValidNumber(singleW, 10, 200) && isValidNumber(singleH, 10, 250)) {
        layoutBuffer = await renderSinglePhotoBuffer(
          rawBuffer,
          singleW,
          singleH,
          safeBg === "transparent" ? "#ffffff" : safeBg
        );
        resolvedPaperWidthMm = singleW;
        resolvedPaperHeightMm = singleH;
      } else {
        layoutBuffer = rawBuffer;
        if (
          isValidNumber(Number(paperWidthMm), 10, 500) &&
          isValidNumber(Number(paperHeightMm), 10, 500)
        ) {
          resolvedPaperWidthMm = Number(paperWidthMm);
          resolvedPaperHeightMm = Number(paperHeightMm);
        }
      }
    } else {
      return NextResponse.json(
        { success: false, error: "No imageBase64 or layoutBase64 provided." },
        { status: 400 }
      );
    }

    const pdfBuffer = await createPdf(layoutBuffer, {
      paperWidthMm: resolvedPaperWidthMm,
      paperHeightMm: resolvedPaperHeightMm,
      isA4: Boolean(isA4),
    });
    const pdfBase64 = `data:application/pdf;base64,${pdfBuffer.toString("base64")}`;

    return NextResponse.json({ success: true, pdfBase64 });
  } catch (error: unknown) {
    if (error instanceof LayoutValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to generate PDF";
    console.error("Export PDF error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
