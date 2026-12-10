import { BookingBar } from "@/components/site/booking/booking-bar";
import { HeroSlider } from "@/components/site/hero-slider";
import { AboutSection } from "@/components/site/sections/about";
import { DirectSection } from "@/components/site/sections/direct";
import { FaqSection } from "@/components/site/sections/faq";
import { GallerySection } from "@/components/site/sections/gallery";
import { LocationSection } from "@/components/site/sections/location";
import { PackagesSection } from "@/components/site/sections/packages";
import { ReviewsSection } from "@/components/site/sections/reviews";
import { RoomsSection } from "@/components/site/sections/rooms";
import { ServicesSection } from "@/components/site/sections/services";
import { StructureSection } from "@/components/site/sections/structure";
import { site } from "@/content/site";
import { getCatalog } from "@/lib/catalog";
import { faqJsonLd, jsonLdScript, lodgingJsonLd } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";

export default async function HomePage() {
  const catalog = await getCatalog();

  const siteUrl = getSiteUrl();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(lodgingJsonLd(catalog, siteUrl))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd())} />
      <section id="topo" className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-white">
        <HeroSlider />
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-40 pt-32 tab:px-8">
          <h1 className="max-w-3xl font-serif text-[clamp(44px,7vw,65px)] font-normal leading-[1.02]">
            {/* A linha de localização faz parte do título principal (palavras-chave da busca) */}
            <span className="eyebrow mb-5 block font-site text-sun">{site.hero.eyebrow}</span>
            {site.hero.titleLine1}
            <br />
            <em>{site.hero.titleLine2}</em>
          </h1>
          <p className="mt-6 max-w-xl text-[17.5px] font-light leading-relaxed text-white/90">{site.hero.subtitle}</p>
        </div>
      </section>

      <div className="relative z-20 mx-auto -mt-28 w-full max-w-3xl px-4 tab:px-8">
        <BookingBar />
      </div>

      <AboutSection />
      <StructureSection />
      <RoomsSection catalog={catalog} />
      <DirectSection />
      <ServicesSection />
      <PackagesSection catalog={catalog} />
      <GallerySection />
      <ReviewsSection />
      <LocationSection />
      <FaqSection />
    </>
  );
}
