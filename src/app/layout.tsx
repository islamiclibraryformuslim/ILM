import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { LocaleEffects } from "@/components/layout/LocaleEffects";
import { ILM_BRAND_FULL_NAME, ILM_BRAND_NAME } from "@/lib/brand/ilm-mark";
import { env } from "@/lib/config/env";
import { isRtlLocale, LOCALE_HTML, resolveLocale } from "@/lib/i18n/locales";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: `${ILM_BRAND_NAME} | ${ILM_BRAND_FULL_NAME}`,
    template: `%s | ${ILM_BRAND_NAME}`,
  },
  description:
    "Explore a structured Islamic knowledge library for the Quran, Hadith, Dua, fundamentals, and daily guidance.",
  applicationName: ILM_BRAND_NAME,
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/brand/icons/favicon.ico", sizes: "any", type: "image/x-icon" },
      { url: "/brand/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/brand/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: ILM_BRAND_NAME,
    title: `${ILM_BRAND_NAME} | ${ILM_BRAND_FULL_NAME}`,
    description: "A reference driven Islamic knowledge library built for clarity and long term learning.",
    images: [
      {
        url: "/brand/social/og-default.png",
        width: 1200,
        height: 630,
        alt: "ILM Arabic wordmark above Islamic Library for Muslim",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${ILM_BRAND_NAME} | ${ILM_BRAND_FULL_NAME}`,
    description: "A reference driven Islamic knowledge library built for clarity and long term learning.",
    images: ["/brand/social/og-default.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#075B46",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const locale = resolveLocale(requestHeaders.get("x-ilm-locale"));

  return (
    <html lang={LOCALE_HTML[locale]} dir={isRtlLocale(locale) ? "rtl" : "ltr"} data-locale={locale} className={GeistSans.variable}>
      <body>
        <LocaleEffects />
        {children}
      </body>
    </html>
  );
}
