import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Crop",
  description: "AI-powered image cropping that keeps the important parts in focus",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Smart Crop",
    description: "AI-powered image cropping that keeps the important parts in focus",
    images: [
      {
        url: "/og.png",
        width: 1920,
        height: 1080,
        alt: "Smart Crop - AI Focal Point Detection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Crop",
    description: "AI-powered image cropping that keeps the important parts in focus",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
