import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Koino — Kasir Modern untuk UMKM",
  description: "Aplikasi kasir POS minimalis, cepat, dan elegan untuk pelaku UMKM modern.",
  keywords: ["POS", "kasir", "UMKM", "point of sale", "inventory"],
  authors: [{ name: "Koino Team" }],
  openGraph: {
    title: "Koino — Kasir Modern untuk UMKM",
    description: "Aplikasi kasir POS minimalis, cepat, dan elegan untuk pelaku UMKM modern.",
    type: "website",
    locale: "id_ID",
  },
  robots: "index, follow",
};

export const viewport: Viewport = {
  themeColor: "#060D1F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/koi-logo-dark.png" sizes="any" />
        <link rel="apple-touch-icon" href="/koi-logo-dark.png" />
      </head>
      <body className="min-h-screen text-[var(--color-fg)]">
        <ClerkProvider>
          <div className="pond-surface" aria-hidden="true" />
          <AuthProvider>
          <LanguageProvider>{children}</LanguageProvider>
          </AuthProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}