"use client";

import { useEffect, useState } from "react";
import { formatReais } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { useBooking } from "./booking/booking-provider";
import { MOBILE_QUERY, useMediaQuery } from "./use-media-query";
import { WhatsAppIcon } from "./whatsapp-icon";

/**
 * Botão flutuante do WhatsApp e, no celular, a barra inferior "Reservar"
 * (aparece depois de passar a barra de busca; o botão flutuante some para não duplicar).
 */
export function FloatingActions({ fromPrice }: { fromPrice: number | null }) {
  const { reserve, state } = useBooking();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [pastBar, setPastBar] = useState(false);

  useEffect(() => {
    const bar = document.getElementById("busca");
    if (!bar) return;
    const io = new IntersectionObserver(([entry]) => {
      setPastBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(bar);
    return () => io.disconnect();
  }, []);

  const showBar = isMobile && pastBar && state.open === null;

  return (
    <>
      <a
        href={waLink("geral")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className={cn(
          "fixed bottom-5 right-5 z-30 flex size-14 items-center justify-center rounded-full bg-wa text-white shadow-[0_8px_24px_rgba(12,53,83,0.25)] transition-[opacity,transform] duration-300",
          "before:absolute before:inset-0 before:animate-[anel_2.4s_ease-out_infinite] before:rounded-full before:border-2 before:border-wa",
          showBar && "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <WhatsAppIcon className="size-7" />
      </a>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-paper px-4 py-3 transition-transform duration-300 ease-site tab:hidden",
          showBar ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
        aria-hidden={!showBar}
      >
        <div className="min-w-0 flex-1 leading-tight">
          {fromPrice !== null && (
            <>
              <span className="block text-[11px] uppercase tracking-[1.5px] text-mut">A partir de</span>
              <span className="font-serif text-[22px]">{formatReais(fromPrice)}</span>
              <span className="text-sm text-mut"> /noite</span>
            </>
          )}
        </div>
        <button type="button" tabIndex={showBar ? 0 : -1} className="btn-site bg-sun text-ink hover:brightness-95" onClick={(e) => reserve(e.currentTarget)}>
          Reservar
        </button>
        <a
          href={waLink("geral")}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={showBar ? 0 : -1}
          aria-label="Falar no WhatsApp"
          className="flex size-11 items-center justify-center rounded-full bg-wa text-white"
        >
          <WhatsAppIcon className="size-5" />
        </a>
      </div>
    </>
  );
}
