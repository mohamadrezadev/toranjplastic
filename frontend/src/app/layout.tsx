import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AstryxProvider } from "@/components/providers/AstryxProvider";
import { vazirmatnArabic, vazirmatnLatin } from "@/design-system/fonts";
import { themeBootstrapScript } from "@/design-system/theme";
import { organizationJsonLd, serializeJsonLd } from "@/lib/jsonld";
import { siteOrigin } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "ترنج پلاستیک | تولید و خدمات تزریق پلاستیک",
    template: "%s | ترنج پلاستیک",
  },
  description: "تولید محصولات کاتالوگ اختصاصی، خدمات تزریق پلاستیک کارمزدی در کهریزک و تأمین انواع مواد اولیه پلیمری در صنایع پلاستیک ترنج.",
  keywords: [
    "ترنج پلاستیک",
    "صنایع پلاستیک ترنج",
    "تزریق پلاستیک",
    "تزریق کارمزدی",
    "تزریق پلاستیک کهریزک",
    "تولید قطعات پلاستیکی",
    "مواد اولیه پلیمری",
    "استعلام تزریق پلاستیک",
  ],
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1219" },
  ],
};

const umamiScriptUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim();
const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatnArabic.variable} ${vazirmatnLatin.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }}
        />
        <Script id="toranj-theme-bootstrap" strategy="beforeInteractive">{themeBootstrapScript}</Script>
        {umamiScriptUrl && umamiWebsiteId ? (
          <Script
            src={umamiScriptUrl}
            data-website-id={umamiWebsiteId}
            strategy="afterInteractive"
          />
        ) : null}
        <AstryxProvider>{children}</AstryxProvider>
      </body>
    </html>
  );
}
