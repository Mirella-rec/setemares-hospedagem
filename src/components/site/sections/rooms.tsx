import { Check } from "lucide-react";
import { site } from "@/content/site";
import type { Catalog } from "@/lib/catalog";
import { formatReais } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fromPrice } from "@/lib/site-pricing";
import { Photo } from "../photo";
import { ReserveButton } from "../reserve-button";
import { SectionHeading } from "../section-heading";

export function RoomsSection({ catalog }: { catalog: Catalog }) {
  return (
    <section id="acomodacoes" className="scroll-mt-[78px] px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="Acomodações" title="Suítes e casas para a sua temporada" className="max-w-2xl" />
        <div
          className={cn(
            "mt-10 grid gap-5 tab:grid-cols-2",
            // Evita cards sobrando na última linha: múltiplos de 4 (ou resto 1 em 3) → 4 colunas; senão 3
            catalog.accommodations.length % 4 === 0 || catalog.accommodations.length % 3 === 1
              ? "wide:grid-cols-4"
              : "desk:grid-cols-3",
          )}
        >
          {catalog.accommodations.map((acc) => {
            const chips = [
              `até ${acc.capacity} ${acc.capacity === 1 ? "pessoa" : "pessoas"}`,
              acc.beds,
              acc.areaM2 ? `${acc.areaM2} m²` : null,
              acc.highlight,
            ].filter(Boolean) as string[];
            return (
              <article key={acc.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <div className="relative">
                  <Photo
                    src={acc.photos[0] ?? null}
                    alt={`Foto: ${acc.name}`}
                    placeholder="linear-gradient(135deg,#38b7fe,#0b6fa8)"
                    className="aspect-[4/3]"
                    sizes="(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 25vw"
                  />
                  {acc.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-ink">
                      {acc.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-[28px] leading-tight">{acc.name}</h3>
                  {acc.description && <p className="mt-2 text-[15px] text-mut">{acc.description}</p>}
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {chips.map((c) => (
                      <li key={c} className="border border-line px-2 py-0.5 text-[12px] text-ink2">
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-5 [margin-top:max(1.5rem,auto)]">
                    <p className="whitespace-nowrap leading-tight">
                      <span className="block text-[11px] uppercase tracking-[1.5px] text-mut">A partir de</span>
                      <span className="font-serif text-[28px]">{formatReais(fromPrice(acc))}</span>
                      <span className="text-sm text-mut"> /noite</span>
                    </p>
                    <ReserveButton className="bg-ink text-white hover:bg-ink2" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-ink2" aria-label="Em todas as acomodações">
          {site.amenities.map((a) => (
            <li key={a} className="flex items-center gap-1.5">
              <Check className="size-4 text-sea" aria-hidden /> {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
