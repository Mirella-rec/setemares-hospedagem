import { site } from "@/content/site";
import { Photo } from "../photo";
import { SectionHeading } from "../section-heading";

export function StructureSection() {
  const { structure } = site;
  return (
    <section id="estrutura" className="scroll-mt-[78px] bg-sand px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow={structure.eyebrow} title={structure.title} className="max-w-2xl" />
        <div className="mt-10 grid gap-5 tab:grid-cols-2 desk:grid-cols-3">
          {structure.items.map((item) => (
            <article key={item.title} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <Photo src={item.photo} alt={item.photoAlt || `Foto: ${item.title}`} placeholder={item.placeholder} className="aspect-[4/3]" sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw" />
              <div className="p-6">
                <h3 className="font-serif text-[26px] leading-tight">{item.title}</h3>
                <p className="mt-2 text-[15px] text-mut">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
