import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
import { Repository } from "@/lib/repositories/store";

// Inter and Hind Siliguri (SIL OFL) are self-hosted from src/app/fonts so the
// build never depends on reaching Google Fonts.
const hindSiliguri = localFont({
  src: [
    { path: "./fonts/HindSiliguri-bengali-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/HindSiliguri-bengali-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/HindSiliguri-bengali-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/HindSiliguri-bengali-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
  preload: false,
});

const inter = localFont({
  src: "./fonts/Inter-latin-var.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

// Li Shohid Abu Sayed (Lipighor) — applied only to Bangla characters via unicode-range,
// so English text and numbers keep using Inter.
const shohidAbuSayed = localFont({
  src: [
    { path: "./fonts/ShohidAbuSayed-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/ShohidAbuSayed-Italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--font-shohid",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0980-09FF, U+200C-200D, U+25CC" },
  ],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await Repository.getSiteSettings());
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo_default_title,
      template: `%s | ${settings.business_name_bn}`,
    },
    description: settings.seo_default_description,
    openGraph: {
      title: settings.seo_default_title,
      description: settings.seo_default_description,
      type: "website",
      locale: "bn_BD",
      siteName: settings.business_name_bn,
      images: ["/images/hero-bengali-kitchen.jpg"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${shohidAbuSayed.variable} ${hindSiliguri.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[#FFF8ED] text-[#29251F] antialiased selection:bg-[#245C45] selection:text-white">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
