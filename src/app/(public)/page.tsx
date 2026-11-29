import { BookingBar } from "@/components/site/booking/booking-bar";
import { HeroSlider } from "@/components/site/hero-slider";
import { site } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <section id="topo" className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-white">
        <HeroSlider />
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-40 pt-32 tab:px-8">
          <p className="eyebrow text-gold">{site.hero.eyebrow}</p>
          <h1 className="mt-5 max-w-3xl font-serif text-[clamp(44px,7vw,65px)] font-normal leading-[1.02]">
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

      <div className="h-24" />
    </>
  );
}
