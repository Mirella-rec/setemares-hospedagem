import "server-only";
import type { Catalog, CatalogAccommodation, CatalogPackage } from "./catalog";
import { quote, roundReais } from "./pricing";

/** "A partir de": diária base arredondada (baixa temporada, dia de semana). */
export function fromPrice(acc: Pick<CatalogAccommodation, "baseRate">): number {
  return Math.round(acc.baseRate / 10) * 10;
}

export type PackagePrice = { value: number; unit: "total" | "noite" } | null;

/**
 * Preço de vitrine do pacote:
 * - datas fixas: menor total entre as acomodações para 2 adultos (com o cupom, se houver);
 * - só cupom: menor diária com o desconto, entre as acomodações em que o cupom vale.
 */
export function packagePrice(pkg: CatalogPackage, catalog: Catalog): PackagePrice {
  const guests = { adults: 2, children: 0 };

  if (pkg.checkIn && pkg.checkOut) {
    const totals = catalog.accommodations
      .map((acc) => quote(acc, pkg.checkIn!, pkg.checkOut!, guests, pkg.couponCode, catalog.ctx))
      .filter((q) => q.errors.length === 0)
      .map((q) => q.total);
    return totals.length ? { value: Math.min(...totals), unit: "total" } : null;
  }

  const coupon = catalog.ctx.coupons.find((c) => c.code === pkg.couponCode);
  if (!coupon) return null;
  const eligible = catalog.accommodations.filter(
    (a) => !coupon.roomTypeSlugs?.length || coupon.roomTypeSlugs.includes(a.slug),
  );
  if (!eligible.length) return null;
  const pct = coupon.kind === "percent" ? (coupon.value ?? 0) : 0;
  return { value: Math.min(...eligible.map((a) => roundReais(fromPrice(a) * (1 - pct)))), unit: "noite" };
}
