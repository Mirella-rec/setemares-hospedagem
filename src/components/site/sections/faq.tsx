import { Plus } from "lucide-react";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { SectionHeading } from "../section-heading";

/** Acordeão nativo (details/summary): funciona sem JavaScript. */
export function FaqSection() {
  return (
    <section id="duvidas" className="scroll-mt-[78px] bg-white px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[860px]">
        <SectionHeading eyebrow="Dúvidas" title="Perguntas frequentes" />
        <div className="mt-10 border-t border-line">
          {site.faq.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(18px,2.2vw,23px)] [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-sea transition-transform duration-300 ease-site group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-6 pr-10 text-[16px] leading-relaxed text-ink2">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-[15px] text-mut">
          Ficou alguma dúvida?{" "}
          <a href={waLink("duvidas")} target="_blank" rel="noopener noreferrer" className="font-medium text-sea underline underline-offset-4">
            Fale com a gente pelo WhatsApp
          </a>
          .
        </p>
      </div>
    </section>
  );
}
