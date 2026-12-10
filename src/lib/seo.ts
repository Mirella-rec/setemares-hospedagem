import "server-only";
import { site } from "@/content/site";
import type { Catalog } from "./catalog";
import { fromPrice } from "./site-pricing";

/** Telefone em formato internacional (+55 13 99614-0472) a partir do número do WhatsApp. */
function phone(): string | undefined {
  const d = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (d.length < 12) return undefined;
  return `+${d.slice(0, 2)} ${d.slice(2, 4)} ${d.slice(4, d.length - 4)}-${d.slice(-4)}`;
}

const reais = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

/**
 * Dados estruturados da pousada (schema.org/LodgingBusiness).
 * A nota do Google NÃO entra aqui: as regras do Google proíbem marcar avaliações vindas de outro site.
 */
export function lodgingJsonLd(catalog: Catalog, siteUrl: string) {
  const abs = (path: string) => new URL(path, siteUrl).toString();
  const prices = catalog.accommodations.map(fromPrice);
  const { street, city, zip, geo } = site.address;

  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${siteUrl}/#pousada`,
    name: site.name,
    description: site.hero.subtitle.replace(/\s*Reserve direto e pague menos\.?$/, ""),
    url: siteUrl,
    image: [
      abs("/opengraph-image.jpg"),
      ...catalog.accommodations.flatMap((a) => (a.photos[0] ? [abs(a.photos[0])] : [])).slice(0, 4),
    ],
    logo: abs("/brand/logo-original.jpg"),
    telephone: phone(),
    priceRange: prices.length ? `${reais(Math.min(...prices))} – ${reais(Math.max(...prices))}` : undefined,
    currenciesAccepted: "BRL",
    paymentAccepted: "Pix",
    address: {
      "@type": "PostalAddress",
      streetAddress: street.replace(" – ", ", "),
      addressLocality: "Guarujá",
      addressRegion: "SP",
      postalCode: zip,
      addressCountry: "BR",
    },
    geo: { "@type": "GeoCoordinates", latitude: geo.lat, longitude: geo.lng },
    hasMap: site.googleMapsPlaceUrl,
    areaServed: city,
    checkinTime: "14:00",
    checkoutTime: "11:00",
    petsAllowed: true,
    numberOfRooms: catalog.accommodations.length,
    amenityFeature: ["Wi-Fi", "Piscina", "Ar-condicionado", "Frigobar", "Chuveiro externo", "Estacionamento para motos"].map(
      (name) => ({ "@type": "LocationFeatureSpecification", name, value: true }),
    ),
    containsPlace: catalog.accommodations.map((a) => ({
      "@type": "Suite",
      name: a.name,
      description: a.description ?? undefined,
      image: a.photos[0] ? abs(a.photos[0]) : undefined,
      bed: a.beds && !a.beds.startsWith("[") ? a.beds : undefined,
      occupancy: { "@type": "QuantitativeValue", maxValue: a.capacity, unitCode: "C62" },
      floorSize: a.areaM2 ? { "@type": "QuantitativeValue", value: a.areaM2, unitCode: "MTK" } : undefined,
    })),
    sameAs: [site.googleMapsPlaceUrl],
  };
}

/** Perguntas frequentes (schema.org/FAQPage). Respostas com [placeholder] ficam de fora. */
export function faqJsonLd() {
  const items = site.faq.filter((f) => !f.a.includes("["));
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** <script type="application/ld+json"> com "<" escapado (evita injeção de HTML). */
export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
