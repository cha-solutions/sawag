import type { Metadata } from "next";
import { Suspense } from "react";
import { Nunito, Quicksand } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { LoadingProvider } from "@/contexts/LoadingContext";
import { Toaster } from "@/components/ui/sonner";
import { FacebookPixel } from "@/components/tracking/FacebookPixel";
import { TikTokPixel } from "@/components/tracking/TikTokPixel";
import { GoogleAnalytics } from "@/components/tracking/GoogleAnalytics";
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Clarity } from "@/components/tracking/Clarity"

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"], // Headings
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], // Body
});

export const metadata: Metadata = {
  title: "N'Junior - Build, Play, Learn, Reuse",
  description: "Eco-friendly clay brick toys that spark creativity and imagination. Traditional Algerian craftsmanship meets modern educational play.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} ${quicksand.variable} font-sans antialiased`}>
        <LanguageProvider>
          <Suspense fallback={null}>
            <LoadingProvider>
              <CartProvider>
              {children}
              <Suspense fallback={null}>
                <FacebookPixel />
              </Suspense>
          <Suspense fallback={null}>
            <TikTokPixel />
          </Suspense>
              <Suspense fallback={null}>
                <GoogleAnalytics />
              </Suspense>
              <Toaster />
              <SpeedInsights />
              <Clarity />
            </CartProvider>
            </LoadingProvider>
          </Suspense>
        </LanguageProvider>
      </body>
    </html>
  );
}
