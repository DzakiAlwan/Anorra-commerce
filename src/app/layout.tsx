import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteHeader } from "@/components/layout/site-header";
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
  title: {
    default: "Anorra Commerce | Pakaian Basic Berkualitas",
    template: "%s | Anorra Commerce",
  },
  description: "Toko baju online Anorra. Pakaian basic berkualitas dengan harga terjangkau. Katalog lengkap, keranjang, dan checkout mudah.",
  keywords: ["anorra", "kaos basic", "pakaian berkualitas", "toko baju online", "fashion indonesia"],
  authors: [{ name: "Anorra Team" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://anorra.com",
    title: "Anorra Commerce",
    description: "Pakaian basic berkualitas dengan harga terjangkau.",
    siteName: "Anorra Commerce",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <CartProvider>
          <SiteHeader />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
