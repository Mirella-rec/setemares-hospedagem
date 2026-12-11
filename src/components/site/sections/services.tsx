import { Check } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { Photo } from "../photo";
import { SectionHeading } from "../section-heading";

export function ServicesSection() {
  return (
    <section id="servicos" className="scroll-mt-[78px] px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-20">
        {site.services.map((svc, i) => (
          <article
            key={svc.id}
            id={svc.id}
            className={cn("grid scroll-mt-[100px] gap-8 desk:grid-cols-2 desk:items-center desk:gap-16", i % 2 === 1 && "desk:[&>*:first-child]:order-2")}
          >
            <Photo src={svc.photo} alt={svc.photoAlt || `Foto: ${svc.eyebrow}`} placeholder={svc.placeholder} className="aspect-[5/4] rounded-2xl" />
            <div>
              <SectionHeading eyebrow={svc.eyebrow} title={svc.title} />
              <p className="mt-5 text-[17.5px] font-light leading-relaxed text-ink2">{svc.text}</p>
              <ul className="mt-6 grid gap-2">
                {svc.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-[15px]">
                    <Check className="mt-0.5 size-4 shrink-0 text-sea" aria-hidden /> {it}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
