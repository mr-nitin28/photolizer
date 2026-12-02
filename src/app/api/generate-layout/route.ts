import { NextResponse } from "next/server";
import {
  generateLayout,
  LayoutValidationError,
} from "@/lib/layout/layoutEngine";

const HEX_COLOR_RE = /^(transparent|#[0-9a-f]{6})$/i;

function isValidNumber(val: unknown, min: number, max: number): val is number {
  return typeof val === "number" && Number.isFinite(val) && val >= min && val <= max;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      imageBase64,
      quantity = 1,
      photoWidthMm = 35,
      photoHeightMm = 45,
      gapMm = 4,
      marginMm = 5,
      paperWidthMm = 210,
      paperHeightMm = 297,
      orientation = "portrait",
      centerGrid = true,
      cutGuideStyle = "corner",
      includeCalibrationBar = true,
      backgroundColorHex = "#ffffff",
    } = body ?? {};

    if (typeof imageBase64 !== "string" || imageBase64.length === 0) {
      return NextResponse.json(
        { success: false, error: "No imageBase64 provided" },
        { status: 400 }
      );
    }

    const q = Number(quantity);
    const pw = Number(photoWidthMm);
    const ph = Number(photoHeightMm);
    const gap = Number(gapMm);
    const margin = Number(marginMm);
    const sheetW = Number(paperWidthMm);
    const sheetH = Number(paperHeightMm);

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
        {
          success: false,
          error: "Invalid layout dimensions or quantity parameters.",
        },
        { status: 400 }
      );
    }

    const safeBg = HEX_COLOR_RE.test(String(backgroundColorHex))
      ? String(backgroundColorHex)
      : "#ffffff";
    const safeOrientation =
      orientation === "landscape" ? "landscape" : "portrait";
    const safeCutStyle =
      cutGuideStyle === "dashed" || cutGuideStyle === "none"
        ? cutGuideStyle
        : "corner";

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const imageBuffer = Buffer.from(base64Data, "base64");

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

    const outputBase64 = `data:image/png;base64,${result.buffer.toString("base64")}`;

    return NextResponse.json({
      success: true,
      layoutBase64: outputBase64,
      maxFit: result.maxFit,
      actualCount: result.actualCount,
      cols: result.cols,
      rows: result.rows,
    });
  } catch (error: unknown) {
    if (error instanceof LayoutValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    console.error("Generate Layout error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
