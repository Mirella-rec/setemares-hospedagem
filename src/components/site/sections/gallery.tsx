"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../section-heading";

/** Grade de fotos + lightbox com setas, teclado (← → Esc) e swipe no celular. */
export function GallerySection() {
  const photos = site.gallery;
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const opened = useRef(0); // foto que abriu o lightbox, para devolver o foco ao fechar

  const go = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length));
  const current = index === null ? null : photos[index];

  return (
    <section id="galeria" className="scroll-mt-[78px] px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="Galeria" title="Um pouco do que te espera" className="max-w-2xl" />
        <ul className="mt-10 grid grid-cols-2 gap-2 desk:grid-cols-3">
          {photos.map((p, i) => (
            <li key={i} className={cn(i === 0 && "col-span-2 row-span-2 desk:col-span-1")}>
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                type="button"
                onClick={() => {
                  opened.current = i;
                  setIndex(i);
                }}
                aria-label={`Ampliar foto ${i + 1} de ${photos.length}: ${p.alt}`}
                className="group block h-full w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
              >
                <span
                  className="block aspect-[4/3] h-full w-full bg-cover bg-center transition-transform duration-500 ease-site group-hover:scale-105"
                  style={{ backgroundImage: p.src ? `url(${p.src})` : p.placeholder }}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Dialog.Root open={index !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="site fixed inset-0 z-50 bg-ink/90 animate-fade-in" />
          <Dialog.Popup
            finalFocus={() => triggers.current[opened.current] ?? true}
            className="site fixed inset-0 z-50 flex items-center justify-center font-site text-white outline-none animate-fade-in"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <Dialog.Title className="sr-only">Galeria de fotos</Dialog.Title>
            {current && (
              <figure className="w-[min(92vw,1100px,calc((100svh-140px)*1.5))]">
                <div
                  role="img"
                  aria-label={current.alt}
                  className="aspect-[3/2] w-full bg-cover bg-center"
                  style={{ backgroundImage: current.src ? `url(${current.src})` : current.placeholder }}
                />
                <figcaption className="mt-3 text-center text-sm text-white/80" aria-live="polite">
                  {current.alt} · {index! + 1}/{photos.length}
                </figcaption>
              </figure>
            )}
            <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <ChevronLeft className="size-6" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <ChevronRight className="size-6" />
            </button>
            <Dialog.Close aria-label="Fechar galeria" className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <X className="size-5" />
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
