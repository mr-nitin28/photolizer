import Link from "next/link";
import { Camera, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {/* Brand column */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="p-1.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl">
                <Camera className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <span
                translate="no"
                className="text-lg font-bold text-white tracking-tight"
              >
                Photo<span className="text-blue-400">lizer</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs text-neutral-400">
              Biometric passport photo alignment, AI background replacement, and
              exact 300 DPI print sheet tiling in your browser.
            </p>
          </div>

          {/* Product links */}
          <div>
            <h2 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Studio
            </h2>
            <ul className="space-y-2.5">
              {[
                { label: "Upload & Crop Photo", href: "/upload" },
                { label: "Print Sheet Studio", href: "/print" },
                { label: "How It Works", href: "/#how-it-works" },
                { label: "Features", href: "/#features" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[32px] text-sm text-neutral-400 hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Privacy */}
          <div>
            <h2 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              Privacy &amp; Compliance
            </h2>
            <ul className="space-y-2.5">
              {[
                { label: "Privacy Policy & Data Handling", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
                { label: "Printing & Scaling Guide", href: "/#printing-guide" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[32px] text-sm text-neutral-400 hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral-400">
            &copy; {new Date().getFullYear()} Photolizer. Zero permanent photo storage.
          </p>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>300 DPI Physical Scale &bull; IndexedDB Local Cache</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
