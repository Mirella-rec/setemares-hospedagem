"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6500;

/** Fotos do hero em crossfade com zoom lento; pausa com prefers-reduced-motion. */
export function HeroSlider() {
  const slides = site.hero.slides;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [slides.length, active]);

  return (
    <>
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        {slides.map((s, i) => (
          <div
            key={i}
            className={cn("absolute inset-0 transition-opacity duration-[1400ms] ease-site", i === active ? "opacity-100" : "opacity-0")}
          >
            <div
              key={i === active ? `on-${active}` : "off"}
              className={cn("absolute inset-0", i === active && "animate-kb")}
              style={s.src ? undefined : { backgroundImage: s.placeholder }}
            >
              {s.src && (
                <Image src={s.src} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
              )}
            </div>
          </div>
        ))}
        {/* Escurece para o texto branco ter contraste */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/25 to-ink/65" />
        {/* Lado do texto: desfoque suave + sombra que se dissolvem para a direita */}
        <div className="absolute inset-y-0 left-0 w-full backdrop-blur-[2px] [mask-image:linear-gradient(to_right,black_0%,black_15%,transparent_100%)] tab:w-[90%] tab:backdrop-blur-[4px]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-ink/30 via-50% to-transparent to-95%" />
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2 tab:bottom-auto tab:left-auto tab:right-8 tab:top-1/2 tab:translate-x-0 tab:flex-col">
        {slides.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Mostrar foto ${i + 1}: ${s.alt}`}
            aria-current={i === active}
            className={cn(
              "size-2.5 rounded-full border border-white/80 transition-colors",
              i === active ? "bg-white" : "bg-transparent hover:bg-white/50",
            )}
          />
        ))}
      </div>
    </>
  );
}
