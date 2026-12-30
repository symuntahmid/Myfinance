import type { Metadata, Viewport } from "next";

import {
  Hind_Siliguri,
  Tiro_Bangla,
  Caveat_Brush,
} from "next/font/google";

import "./globals.css";

import { ThemeProvider } from "@/app/context/ThemeContext";
import { LanguageProvider } from "@/app/context/LanguageContext";
import PwaRegister from "@/app/components/PwaRegister";
import SplashIntro from "@/app/components/SplashIntro";
import StoryIntro from "@/app/components/StoryIntro";
import UndoToast from "@/app/components/UndoToast";
import BanglaDigits from "@/app/components/BanglaDigits";

/* ==========================================
   FONTS

   Hind Siliguri: clean text for Bangla and English.
   Tiro Bangla:   a Bangla book serif for greetings
                  and big numbers.
========================================== */

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const tiro = Tiro_Bangla({
  variable: "--font-tiro",
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const hand = Caveat_Brush({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B2A3F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  applicationName: "ShorolMoney",
  appleWebApp: {
    capable: true,
    title: "ShorolMoney",
    statusBarStyle: "default",
  },
  title: "ShorolMoney | Your Personal CFO",

  description:
    "AI powered personal finance behaviour changing application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`
        ${hind.variable}
        ${tiro.variable}
        ${hand.variable}
        h-full
        antialiased
      `}
    >
      <body
        className="
          min-h-screen
          bg-[var(--background)]
          text-[var(--foreground)]
          font-sans
          tracking-[-0.01em]
        "
      >
        <SplashIntro />
        <StoryIntro />
        <PwaRegister />

        <ThemeProvider>
          <LanguageProvider>
            <BanglaDigits />
            <UndoToast />
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}