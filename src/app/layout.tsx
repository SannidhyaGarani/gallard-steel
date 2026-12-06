import type { Metadata, Viewport } from "next";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/800.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { siteContent } from "@/content/siteContent";

export const viewport: Viewport = {
  themeColor: "#0a0c0f",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteContent.seo.url),
  title: siteContent.seo.title,
  description: siteContent.seo.description,
  keywords: [
    "Gallard Steel Limited",
    "S.G. Iron Castings",
    "Ductile Iron Castings",
    "Grey Cast Iron",
    "Special Alloy Castings",
    "Traction Motor Gear Case",
    "Railway Castings India",
    "Pithampur Foundry",
    "Indore Precision Machining",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteContent.seo.url,
    siteName: siteContent.company.name,
    title: siteContent.seo.title,
    description: siteContent.seo.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.seo.title,
    description: siteContent.seo.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteContent.company.name,
    url: siteContent.seo.url,
    foundingDate: String(siteContent.company.established),
    email: siteContent.company.email,
    telephone: siteContent.company.phone,
    address: [
      {
        "@type": "PostalAddress",
        name: siteContent.company.addresses.manufacturing.label,
        streetAddress: `${siteContent.company.addresses.manufacturing.line1}, ${siteContent.company.addresses.manufacturing.line2}`,
        addressLocality: "Pithampur, Dhar",
        addressRegion: "Madhya Pradesh",
        addressCountry: "IN",
      },
      {
        "@type": "PostalAddress",
        name: siteContent.company.addresses.registered.label,
        streetAddress: `${siteContent.company.addresses.registered.line1}, ${siteContent.company.addresses.registered.line2}`,
        addressLocality: "Indore",
        addressRegion: "Madhya Pradesh",
        addressCountry: "IN",
      },
    ],
    member: siteContent.leadership.profiles.map((leader) => ({
      "@type": "Person",
      name: leader.name,
      jobTitle: leader.role,
    })),
  };

  return (
    <html lang="en">
      <body className="bg-[#0a0c0f] text-[#eceee9] antialiased selection:bg-[#e85d1a] selection:text-[#0a0c0f]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
