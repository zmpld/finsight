import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AuthLinkHandler from "./_components/AuthLinkHandler";
import { ThemeProvider, ThemedToaster } from "./_components/theme";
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
  themeColor: "#eef4e4",
};

// Runs before the first paint so a saved dark-mode choice never flashes light.
// Light is the default when nothing has been saved.
const themeScript = `try{if(localStorage.getItem("finsight-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col text-sage-900 font-sans">
        <ThemeProvider>
          {children}
          <AuthLinkHandler />
          <ThemedToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
