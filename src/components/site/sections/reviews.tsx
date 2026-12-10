import { Heart, House, MapPin, Star } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

const icons = { heart: Heart, map: MapPin, home: House } as const;

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("flex gap-0.5", className)} role="img" aria-label={`${String(rating).replace(".", ",")} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, rating - n + 1));
        return (
          <span key={n} className="relative inline-block size-[1em]" aria-hidden>
            <Star className="absolute inset-0 size-full fill-line text-line" strokeWidth={1.5} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="size-[1em] fill-sun text-[#e0b400]" strokeWidth={1.5} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

/** Avaliações: nota do Google, o que os hóspedes destacam e depoimentos reais. */
export function ReviewsSection() {
  const { platforms, highlights, items } = site.reviews;
  if (!items.length && !platforms.length) return null;
  const google = platforms[0];
  const score = google ? Number(google.score.replace(",", ".")) : 5;

  return (
    <section id="depoimentos" className="scroll-mt-[78px] bg-sand px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-sea">Avaliações</p>
          <h2 className="mt-3 font-serif text-[clamp(32px,4.2vw,41px)] font-normal leading-[1.08] tracking-[-0.2px]">
            Bem avaliada por quem já veio
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[16.5px] leading-relaxed text-ink2">
            A nota e os comentários vêm de quem já se hospedou com a gente no Google.
          </p>
        </div>

        {google && (
          <div className="mx-auto mt-10 flex max-w-xl flex-col items-center gap-5 rounded-3xl border border-line bg-white px-6 py-7 text-center shadow-card tab:flex-row tab:justify-between tab:px-8 tab:text-left">
            <div className="flex items-center gap-4">
              <GoogleMark className="size-10 shrink-0" />
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-[46px] leading-none">{google.score}</span>
                  <Stars rating={score} className="text-[20px]" />
                </div>
                <p className="mt-1 text-[13px] font-bold uppercase tracking-[1.5px] text-mut">
                  {google.count ? `${google.count} no ${google.name}` : google.name}
                </p>
              </div>
            </div>
            <a
              href={google.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-site shrink-0 border border-ink/20 text-ink hover:bg-sand"
            >
              Ver no Google
            </a>
          </div>
        )}

        {highlights.length > 0 && (
          <ul className="mt-12 grid gap-4 tab:grid-cols-3">
            {highlights.map((h) => {
              const Icon = icons[h.icon as keyof typeof icons];
              return (
                <li key={h.title} className="flex flex-col items-center px-4 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-sun/60 text-navy">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-serif text-[22px] leading-tight">{h.title}</h3>
                  <p className="mt-1.5 max-w-[30ch] text-[15px] text-mut">{h.text}</p>
                </li>
              );
            })}
          </ul>
        )}

        {items.length > 0 && (
          <ul
            className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 tab:mx-0 tab:grid tab:grid-cols-2 tab:overflow-visible tab:px-0 desk:grid-cols-3"
            aria-label="Depoimentos de hóspedes"
          >
            {items.map((r, i) => (
              <li
                key={i}
                className="flex w-[min(84vw,360px)] shrink-0 snap-center flex-col rounded-2xl border border-line bg-white p-6 shadow-card tab:w-auto"
              >
                <div className="flex items-center justify-between">
                  <Stars rating={r.rating} className="text-[16px]" />
                  <GoogleMark className="size-5" />
                </div>
                <blockquote className="mt-4 flex-1 text-[15.5px] leading-relaxed text-ink2">“{r.text}”</blockquote>
                <footer className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky font-bold text-white" aria-hidden>
                    {r.author.replace(/[^\p{L}]/gu, "").charAt(0).toUpperCase() || "?"}
                  </span>
                  <span className="text-sm leading-tight">
                    <span className="block font-bold text-ink">{r.author}</span>
                    <span className="text-mut">
                      {r.url ? (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">
                          {r.source}
                        </a>
                      ) : (
                        r.source
                      )}
                      {r.date ? ` · ${r.date}` : ""}
                    </span>
                  </span>
                </footer>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
