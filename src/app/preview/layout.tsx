import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portrait Preview & Digital Export",
  description:
    "Inspect portrait cutout, switch consular background colors, tune exposure, and export HD PNG, single-card PDF, or digital e-visa JPEG.",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
