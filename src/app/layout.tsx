import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://photolizer.app";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfd" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Photolizer — Biometric Passport Photo Studio & 300 DPI Print Sheets",
    template: "%s | Photolizer",
  },
  description:
    "Biometric passport photo cropper, HD background replacement, e-visa JPEG sizing, and 300 DPI print sheets on 4×6, 5×7, A4, or US Letter.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Photolizer",
    title: "Photolizer — Biometric Passport Photo Studio & 300 DPI Print Sheets",
    description:
      "Biometric passport photo cropper, HD background replacement, e-visa JPEG sizing, and 300 DPI print sheets on 4×6, 5×7, A4, or US Letter.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Photolizer Biometric Passport Photo Studio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Photolizer — Biometric Passport Photo Studio",
    description:
      "Biometric alignment, HD background replacement, digital e-visa sizing, and 300 DPI print sheets.",
    images: ["/opengraph-image"],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('photolizer_theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = saved === 'dark' || (!saved && prefersDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  } catch (e) {}
})();
`;

const siteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Photolizer",
  url: siteUrl,
  description:
    "Biometric passport photo cropper, HD background replacement, e-visa JPEG sizing, and 300 DPI print sheets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <Navbar />
          <div id="main-content" className="flex-1 flex flex-col">
            {children}
          </div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
