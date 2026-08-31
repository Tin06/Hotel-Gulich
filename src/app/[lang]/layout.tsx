import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { LANGS, OG_LOCALE, isLang, makeT, type Lang } from "@/lib/i18n";
import { PROPERTY } from "@/lib/content";
import { LightboxProvider } from "@/components/Lightbox";
import "../globals.css";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#14170F" },
    { media: "(prefers-color-scheme: light)", color: "#EFECE4" },
  ],
  viewportFit: "cover",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = makeT(lang);
  const og = `${PROPERTY.site}/og.jpg`;

  return {
    metadataBase: new URL(PROPERTY.site),
    title: t("doc.title"),
    description: t("doc.desc"),
    alternates: {
      canonical: `/${lang}`,
      languages: {
        ...Object.fromEntries(LANGS.map((l) => [l, `/${l}`])),
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      siteName: PROPERTY.name,
      title: t("doc.title"),
      description: t("doc.desc"),
      locale: OG_LOCALE[lang],
      url: `/${lang}`,
      images: [{ url: og, width: 1200, height: 800 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/**
 * Preload only what the first screen actually paints, because every preloaded
 * byte competes with the hero photograph, which is the LCP element.
 *
 * The hero headline and the wordmark are EB Garamond and are pure latin in all
 * three languages ("Istria beyond time", "Istra izvan vremena", "Istrien
 * jenseits der Zeit", "Castello Gulich"), so eb-garamond-latin-ext — 114 kB, by
 * far the largest of the four — is never preloaded: nothing above the fold
 * needs it, and the about copy and footer that do can pick it up from the
 * stylesheet under font-display: swap.
 *
 * The nav and buttons are Archivo. Only Croatian puts a latin-ext codepoint up
 * there, in "Kuća", so /hr alone also preloads archivo-latin-ext.
 */
const FONTS = ["/fonts/eb-garamond-latin.woff2", "/fonts/archivo-latin.woff2"];

const FONTS_EXTRA: Partial<Record<Lang, string[]>> = {
  hr: ["/fonts/archivo-latin-ext.woff2"],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = makeT(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: PROPERTY.name,
    url: `${PROPERTY.site}/${lang}`,
    description: t("doc.desc"),
    address: {
      "@type": "PostalAddress",
      streetAddress: PROPERTY.street,
      addressLocality: PROPERTY.city,
      postalCode: PROPERTY.postal,
      addressRegion: PROPERTY.region,
      addressCountry: PROPERTY.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: PROPERTY.lat, longitude: PROPERTY.lon },
    starRating: { "@type": "Rating", ratingValue: 3 },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: PROPERTY.rating,
      bestRating: 10,
      worstRating: 1,
      ratingCount: PROPERTY.reviewCount,
    },
    numberOfRooms: PROPERTY.rooms,
    checkinTime: PROPERTY.checkin,
    checkoutTime: PROPERTY.checkout,
    petsAllowed: false,
  };

  return (
    <html lang={lang}>
      <head>
        {[...FONTS, ...(FONTS_EXTRA[lang] ?? [])].map((href) => (
          <link key={href} rel="preload" as="font" type="font/woff2" href={href} crossOrigin="anonymous" />
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="absolute -left-[9999px] top-0 z-100 rounded-edge bg-accent px-5 py-3 text-on-accent focus:left-3 focus:top-3"
        >
          {t("a11y.skip")}
        </a>
        <LightboxProvider
          closeLabel={t("a11y.close")}
          prevLabel={t("rooms.photoPrev")}
          nextLabel={t("rooms.photoNext")}
        >
          {children}
        </LightboxProvider>
      </body>
    </html>
  );
}
