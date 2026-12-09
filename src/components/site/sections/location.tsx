import { MapPin } from "lucide-react";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { SectionHeading } from "../section-heading";
import { WhatsAppIcon } from "../whatsapp-icon";

export function LocationSection() {
  const { location } = site;
  return (
    <section id="localizacao" className="scroll-mt-[78px] px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-10 desk:grid-cols-2 desk:items-center">
        <div>
          <SectionHeading eyebrow={location.eyebrow} title={location.title} />
          <p className="mt-5 text-[17.5px] font-light leading-relaxed text-ink2">{location.text}</p>
          <p className="mt-4 text-[15px] text-ink">
            {site.address.street}
            <br />
            {site.address.city}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={site.googleMapsPlaceUrl} target="_blank" rel="noopener noreferrer" className="btn-site bg-sea text-white hover:bg-sea/90">
              <MapPin className="size-5" aria-hidden /> Ver no Google Maps
            </a>
            <a href={waLink("localizacao")} target="_blank" rel="noopener noreferrer" className="btn-site bg-wa text-ink hover:brightness-95">
              <WhatsAppIcon className="size-5" /> Como chegar
            </a>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px bg-line">
          {location.distances.map((d) => (
            <div key={d.label} className="bg-paper p-6">
              <MapPin className="size-5 text-sea" aria-hidden />
              <dt className="mt-3 text-[12px] uppercase tracking-[1.5px] text-mut">{d.label}</dt>
              <dd className="mt-1 font-serif text-[26px] leading-tight">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
