import { site } from "@/content/site";
import { SectionHeading } from "../section-heading";

/** Só aparece quando houver avaliações reais cadastradas em src/content/site.ts. */
export function ReviewsSection() {
  const { platforms, items } = site.reviews;
  if (!items.length) return null;
  return (
    <section id="depoimentos" className="scroll-mt-[78px] bg-sand px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="Depoimentos" title="Quem já veio conta" className="max-w-2xl" />
        {platforms.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-8">
            {platforms.map((p) => (
              <li key={p.name}>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="block hover:underline">
                  <span className="font-serif text-[44px] leading-none">{p.score}</span>
                  <span className="mt-1 block text-[12px] uppercase tracking-[1.5px] text-mut">{p.name}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4" aria-label="Avaliações">
          {items.map((r, i) => (
            <li key={i} className="w-[min(86vw,380px)] shrink-0 snap-start rounded-2xl border border-line bg-white p-6">
              <p className="text-sun" aria-label="5 estrelas">★★★★★</p>
              <blockquote className="mt-3 text-[15.5px] leading-relaxed text-ink2">“{r.text}”</blockquote>
              <p className="mt-4 text-sm">
                <span className="font-medium">{r.author}</span>
                <span className="text-mut"> · {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">{r.source}</a> : r.source}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
