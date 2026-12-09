import { Check } from "lucide-react";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { ReserveButton } from "../reserve-button";
import { SectionHeading } from "../section-heading";

export function DirectSection() {
  const { direct } = site;
  return (
    <section id="reserve-direto" className="bg-forest px-5 py-20 text-white tab:px-8 tab:py-24">
      <div className="mx-auto grid max-w-[1180px] gap-10 desk:grid-cols-[1.2fr_1fr] desk:items-center">
        <div>
          <SectionHeading eyebrow={direct.eyebrow} title={direct.title} dark />
          <p className="mt-5 max-w-xl text-[17.5px] font-light leading-relaxed text-white/85">{direct.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ReserveButton coupon={site.booking.directCoupon} className="bg-terra text-white hover:bg-terra/90">
              Reservar agora
            </ReserveButton>
            <a href={waLink("duvidas")} target="_blank" rel="noopener noreferrer" className="btn-site border border-white/40 text-white hover:bg-white/10">
              Tirar dúvidas
            </a>
          </div>
        </div>
        <ul className="grid gap-3 border-l border-white/15 pl-8">
          {direct.perks.map((p) => (
            <li key={p} className="flex items-start gap-3 text-[16px]">
              <Check className="mt-1 size-4 shrink-0 text-gold" aria-hidden /> {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
