import { site } from "@/content/site";
import { SectionHeading } from "../section-heading";

/** Só aparece quando houver notas ou avaliações reais cadastradas em src/content/site.ts. */
export function ReviewsSection() {
  const { platforms, items } = site.reviews;
  if (!items.length && !platforms.length) return null;
  return (
    <section id="depoimentos" className="scroll-mt-[78px] bg-sand px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading
          eyebrow="Avaliações"
          title={items.length ? "Quem já veio conta" : "Bem avaliada por quem já veio"}
          className="max-w-2xl"
        />
        {platforms.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-8">
            {platforms.map((p) => (
              <li key={p.name}>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="block hover:underline">
                  <span className="flex items-baseline gap-2">
                    <span className="font-serif text-[52px] leading-none">{p.score}</span>
                    <span className="text-sun [text-shadow:0_0_1px_#0f2d45]" aria-hidden>★★★★★</span>
                  </span>
                  <span className="mt-1 block text-[12px] font-bold uppercase tracking-[1.5px] text-mut">
                    {p.name}
                    {p.count ? ` · ${p.count}` : ""}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {platforms[0] && (
          <a
            href={platforms[0].url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block text-[13px] font-bold uppercase tracking-[2px] text-sea hover:underline"
          >
            Ler as avaliações no {platforms[0].name} →
          </a>
        )}
        {items.length > 0 && (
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
        )}
      </div>
    </section>
  );
}
