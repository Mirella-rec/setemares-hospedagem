import { PawPrint, Waves, WavesLadder, Wifi } from "lucide-react";
import { site } from "@/content/site";
import { SectionHeading } from "../section-heading";

const icons = { waves: Waves, pool: WavesLadder, paw: PawPrint, wifi: Wifi } as const;

export function AboutSection() {
  const { about } = site;
  return (
    <section id="pousada" className="scroll-mt-[78px] px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-12 desk:grid-cols-[1fr_1.1fr] desk:gap-20">
        <div>
          <SectionHeading eyebrow={about.eyebrow} title={about.title} />
          {about.text.map((p) => (
            <p key={p} className="mt-5 text-[17.5px] font-light leading-relaxed text-ink2">
              {p}
            </p>
          ))}
          <a href="#acomodacoes" className="mt-7 inline-block text-[13px] font-medium uppercase tracking-[2px] text-sea hover:underline">
            Conheça as acomodações →
          </a>
        </div>
        <ul className="grid gap-px self-start bg-line tab:grid-cols-2">
          {about.highlights.map((h) => {
            const Icon = icons[h.icon as keyof typeof icons];
            return (
              <li key={h.title} className="bg-paper p-6">
                <Icon className="size-7 text-sea" aria-hidden />
                <p className="mt-4 font-serif text-[23px] leading-tight">{h.title}</p>
                <p className="mt-1.5 text-[15px] text-mut">{h.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
