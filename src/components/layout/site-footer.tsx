import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

const COLUMNS = [
  {
    title: "Belanja",
    links: [
      { href: "/produk", label: "Semua produk" },
      { href: "/produk?kategori=kaos", label: "Kaos" },
      { href: "/keranjang", label: "Keranjang" },
    ],
  },
  {
    title: "Pesanan",
    links: [
      { href: "/pesanan", label: "Riwayat pesanan" },
      { href: "/checkout", label: "Cara checkout" },
      { href: "/pesanan", label: "Lacak pesanan" },
    ],
  },
  
  {
    title: "Tentang",
    links: [
      { href: "/#tentang", label: "Tentang Anorra" },
      { href: "/", label: "Beranda" },
      { href: "/produk", label: "Katalog" },
    ],
  },
];

const SOCIALS = [
  { name: "Instagram", href: "https://instagram.com/anorra", src: "/images/tailstore/social_icons/instagram.svg" },
  { name: "WhatsApp", href: "https://wa.me/6281234567890", src: "/images/tailstore/social_icons/whatsapp.svg" },
];

const PAYMENTS = [
  { name: "PayPal", src: "/images/tailstore/social_icons/paypal.svg" },
  { name: "Stripe", src: "/images/tailstore/social_icons/stripe.svg" },
  { name: "Visa", src: "/images/tailstore/social_icons/visa.svg" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface text-muted">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="mb-5 text-sm font-semibold uppercase tracking-wider text-ink">
                {column.title}
              </h4>
              <ul className="space-y-3 text-[13px]">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <BrandLogo />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed">
              Pakaian basic sederhana untuk keseharian. Katalog rapi, checkout mudah, dan stok
              terkendali.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIALS.map((social) => (
                <Link
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white transition-colors hover:border-primary"
                >
                  <Image
                    src={social.src}
                    alt={social.name}
                    width={18}
                    height={18}
                    unoptimized
                    className="h-4 w-4"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-[12px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Anorra Commerce. Hak cipta dilindungi.</p>
          <p>Dibuat untuk belanja pakaian basic yang lebih mudah.</p>
          <div className="flex items-center gap-2">
            {PAYMENTS.map((payment) => (
              <span
                key={payment.name}
                className="flex h-8 w-12 items-center justify-center rounded-lg border border-line bg-white px-1"
              >
                <Image
                  src={payment.src}
                  alt={payment.name}
                  width={40}
                  height={24}
                  unoptimized
                  className="max-h-5 w-auto"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
