import type { Metadata } from "next";
import "./globals.css";
import AnalyticsProvider from "./analytics-provider";
import GoogleAnalytics from "./google-analytics";
import MicrosoftClarity from "./microsoft-clarity";
import MetaPixel from "./meta-pixel";
import OfferProvider from "./offer-provider";
import { initialDisplayOfferStatus } from "../lib/launch-offer";

export const metadata: Metadata = {
  metadataBase: new URL("https://careerpilot.store"),
  title: {
    default: "CareerPilot | A Clearer Way Forward",
    template: "%s | CareerPilot",
  },
  description: "Practical career tools for India's next generation. Check your résumé for free, explore job-search resources, and move forward with direction.",
  applicationName: "CareerPilot",
  authors: [{ name: "CareerPilot", url: "https://careerpilot.store" }],
  creator: "CareerPilot",
  publisher: "CareerPilot",
  referrer: "origin-when-cross-origin",
  other: { "p:domain_verify": "74b750c3e82fc1cca67dcd45a8d43468" },
  alternates: { canonical: "/" },
  category: "Career development",
  keywords: ["AI job search", "job fit checker", "resume job description match", "AI resume template", "job search checklist", "AI prompts for job seekers", "career planning"],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "CareerPilot",
    title: "CareerPilot | A Clearer Way Forward",
    description: "Practical career tools for India's next generation.",
    images: [{ url: "/assets/careerpilot-home-hero-desktop.webp", width: 1672, height: 941, alt: "CareerPilot: a clearer way forward" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CareerPilot | A Clearer Way Forward",
    description: "Practical career tools for India's next generation.",
    images: ["/assets/careerpilot-home-hero-desktop.webp"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const offer = initialDisplayOfferStatus();
  return <html lang="en"><head><link rel="preload" href="/fonts/dm-sans-latin-9fea608a.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /><link rel="preload" href="/fonts/instrument-serif-latin-5eb09b5a.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body><OfferProvider initialOffer={offer}>{children}<AnalyticsProvider /><GoogleAnalytics /><MicrosoftClarity /><MetaPixel /></OfferProvider></body></html>;
}
