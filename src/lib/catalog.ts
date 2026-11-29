import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Unit } from "./availability";
import type { Accommodation, Coupon, PricingContext, Season } from "./pricing";
import { createAdminClient } from "./supabase/admin";

export type CatalogAccommodation = Accommodation & {
  description: string | null;
  beds: string | null;
  areaM2: number | null;
  highlight: string | null;
  badge: string | null;
  photos: string[];
  units: number;
};

export type CatalogPackage = {
  slug: string;
  name: string;
  badge: string | null;
  periodLabel: string | null;
  description: string | null;
  checkIn: string | null;
  checkOut: string | null;
  includes: string[];
  couponCode: string | null;
};

export type Catalog = {
  accommodations: CatalogAccommodation[];
  units: Unit[];
  ctx: PricingContext;
  packages: CatalogPackage[];
};

/**
 * Catálogo completo (inclui cupons: NUNCA envie inteiro ao navegador).
 * Invalidado com updateTag("catalog") nas actions do painel.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const db = createAdminClient();
  const [types, rooms, seasons, settings, coupons, packages] = await Promise.all([
    db
      .from("room_types")
      .select("id, slug, name, description, capacity, base_price, beds, area_m2, highlight, badge, photos")
      .eq("active", true)
      .order("sort_order")
      .order("base_price"),
    db.from("rooms").select("id, number, room_type_id").eq("status", "available"),
    db.from("seasons").select("name, starts_on, ends_on, multiplier, min_nights, priority"),
    db.from("pricing_settings").select("*").single(),
    db.from("coupons").select("*").eq("active", true),
    db.from("packages").select("*").eq("active", true).order("sort_order"),
  ]);

  const failed = [types, rooms, seasons, settings, coupons, packages].find((r) => r.error);
  if (failed?.error) throw new Error(`Erro ao carregar o catálogo: ${failed.error.message}`);

  const units: Unit[] = rooms.data!.map((r) => ({ id: r.id, number: r.number, roomTypeId: r.room_type_id }));
  const s = settings.data!;

  return {
    accommodations: types.data!.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      capacity: t.capacity,
      baseRate: Number(t.base_price),
      description: t.description,
      beds: t.beds,
      areaM2: t.area_m2,
      highlight: t.highlight,
      badge: t.badge,
      photos: t.photos,
      units: units.filter((u) => u.roomTypeId === t.id).length,
    })),
    units,
    ctx: {
      seasons: seasons.data!.map(
        (x): Season => ({
          name: x.name,
          startsOn: x.starts_on,
          endsOn: x.ends_on,
          multiplier: Number(x.multiplier),
          minNights: x.min_nights,
          priority: x.priority,
        }),
      ),
      settings: {
        weekendDays: s.weekend_days,
        weekendMultiplier: Number(s.weekend_multiplier),
        pixDiscount: Number(s.pix_discount),
        depositRate: Number(s.deposit_rate),
        freeCancelDays: s.free_cancel_days,
        holdHours: s.hold_hours,
        maxGuests: s.max_guests,
      },
      coupons: coupons.data!.map(
        (c): Coupon => ({
          code: c.code,
          kind: c.kind,
          value: c.value === null ? null : Number(c.value),
          roomTypeSlugs: c.room_type_slugs,
          minNights: c.min_nights,
          validFrom: c.valid_from,
          validTo: c.valid_to,
          ruleMessage: c.rule_message,
          active: c.active,
        }),
      ),
    },
    packages: packages.data!.map((p) => ({
      slug: p.slug,
      name: p.name,
      badge: p.badge,
      periodLabel: p.period_label,
      description: p.description,
      checkIn: p.check_in,
      checkOut: p.check_out,
      includes: p.includes,
      couponCode: p.coupon_code,
    })),
  };
}
