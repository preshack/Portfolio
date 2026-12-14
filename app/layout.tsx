import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { edition } from "./edition";
import { personJsonLd, serializeJsonLd, websiteJsonLd } from "./seo";
import { absoluteUrl, siteUrl } from "./site";
import { VisitCounter } from "./_components/visit-counter";
import "./globals.css";

const masthead = localFont({
  src: "./fonts/abril-fatface.woff2",
  variable: "--masthead",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const display = localFont({
  src: [
    { path: "./fonts/playfair.woff2", weight: "400 900", style: "normal" },
    {
      path: "./fonts/playfair-italic.woff2",
      weight: "400 900",
      style: "italic",
    },
  ],
  variable: "--display",
  display: "swap",
});
const body = localFont({
  src: "./fonts/source-serif.woff2",
  variable: "--body",
  weight: "400 700",
  display: "swap",
});

const { description, socialImage, title } = edition.seo;
const socialImageUrl = absoluteUrl(socialImage.src);
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [personJsonLd(), websiteJsonLd()],
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: title,
    template: `%s | ${edition.name}`,
  },
  description,
  applicationName: edition.name,
  authors: [{ name: edition.name, url: absoluteUrl("/") }],
  creator: edition.name,
  publisher: edition.name,
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    siteName: edition.name,
    locale: "en_US",
    title,
    description,
    url: "/",
    firstName: "Preshak",
    lastName: "Bhattarai",
    username: "preshack",
    images: [
      {
        url: socialImageUrl,
        width: socialImage.width,
        height: socialImage.height,
        alt: socialImage.alt,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [
      {
        url: socialImageUrl,
        width: socialImage.width,
        height: socialImage.height,
        alt: socialImage.alt,
      },
    ],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#e6d8b5",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${masthead.variable} ${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd) }}
        />
        <VisitCounter />
        {children}
      </body>
    </html>
  );
}
