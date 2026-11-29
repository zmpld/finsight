import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { Toaster } from "sonner";
import AuthLinkHandler from "./_components/AuthLinkHandler";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default: "Finsight",
    template: "%s | Finsight",
  },
  description: "Track your income, expenses, and budgets.",
  icons: {
    icon: "/finsight-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        {children}
        <AuthLinkHandler />
        <Toaster
          theme="dark"
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{ duration: 4000 }}
          style={
            {
              "--normal-bg": "#0f172a",
              "--normal-border": "#334155",
              "--normal-text": "#f1f5f9",
              "--success-bg": "#052e24",
              "--success-border": "#065f46",
              "--success-text": "#6ee7b7",
              "--error-bg": "#2a0f14",
              "--error-border": "#7f1d1d",
              "--error-text": "#fca5a5",
            } as CSSProperties
          }
        />
      </body>
    </html>
  );
}
