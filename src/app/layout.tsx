import type { Metadata, Viewport } from "next";
import { Inter, Cairo } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";
import { NavBar } from "@/components/nav-bar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-arabic" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "NutriTrack — تتبع غذائك",
  description: "Track your daily nutrition, analyze meals from videos, and hit your goals.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "NutriTrack" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={cn("min-h-screen bg-black font-sans antialiased", inter.variable, cairo.variable)}>
        <Providers>
          <main className="mx-auto w-full max-w-md px-0 pb-24 sm:px-0">{children}</main>
          <NavBar />
        </Providers>
      </body>
    </html>
  );
}
