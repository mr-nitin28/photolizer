import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "300 DPI Passport Print Sheet Studio",
  description:
    "Configure 300 DPI multi-photo print sheets on 4x6, 5x7, A4, or US Letter with corner crop marks and scale check ruler.",
  robots: { index: false, follow: false },
};

export default function PrintLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
