import { Check } from "lucide-react";
import type { Catalog } from "@/lib/catalog";
import { formatReais } from "@/lib/format";
import { packagePrice } from "@/lib/site-pricing";
import { ReserveButton } from "../reserve-button";
import { SectionHeading } from "../section-heading";

export function PackagesSection({ catalog }: { catalog: Catalog }) {
  if (!catalog.packages.length) return null;
  return (
    <section id="pacotes" className="scroll-mt-[78px] bg-sand2 px-5 py-20 tab:px-8 tab:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="Pacotes" title="Motivos para vir (ou ficar mais)" className="max-w-2xl" />
        <div className="mt-10 grid gap-5 tab:grid-cols-2 desk:grid-cols-3">
          {catalog.packages.map((pkg) => {
            const price = packagePrice(pkg, catalog);
            return (
              <article key={pkg.slug} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card">
                {pkg.badge && (
                  <span className="self-start rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-white">{pkg.badge}</span>
                )}
                {pkg.periodLabel && <p className="mt-4 text-[12px] uppercase tracking-[1.5px] text-mut">{pkg.periodLabel}</p>}
                <h3 className="mt-1 font-serif text-[28px] leading-tight">{pkg.name}</h3>
                {pkg.description && <p className="mt-2 text-[15px] text-mut">{pkg.description}</p>}
                <ul className="mt-4 grid gap-1.5">
                  {pkg.includes.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-[14px]">
                      <Check className="mt-0.5 size-4 shrink-0 text-sea" aria-hidden /> {it}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  {pkg.couponCode && (
                    <p className="text-[13px] text-mut">
                      Cupom <span className="font-bold tracking-[1px] text-sea">{pkg.couponCode}</span>
                    </p>
                  )}
                  {price && (
                    <p className="mt-1 leading-tight">
                      <span className="text-[11px] uppercase tracking-[1.5px] text-mut">A partir de </span>
                      <span className="font-serif text-[28px]">{formatReais(price.value)}</span>
                      <span className="text-sm text-mut">{price.unit === "noite" ? " /noite" : " no total"}</span>
                    </p>
                  )}
                  <ReserveButton
                    coupon={pkg.couponCode}
                    checkIn={pkg.checkIn}
                    checkOut={pkg.checkOut}
                    className="mt-4 w-full bg-ink text-white hover:bg-ink2"
                  >
                    {pkg.checkIn ? "Ver disponibilidade" : "Escolher datas"}
                  </ReserveButton>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
