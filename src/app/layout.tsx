import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
    <html lang="id" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
