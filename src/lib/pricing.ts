/**
 * Regras de preço da reserva direta.
 *
 * Funções puras (sem acesso a banco): rodam no servidor e no navegador.
 * O valor gravado num pedido é SEMPRE recalculado no servidor com estas funções.
 *
 * Datas são strings ISO "YYYY-MM-DD" tratadas em UTC, para não depender do fuso.
 * Uma "noite" é identificada pela data em que começa; o check-out é exclusivo.
 */

export type DateISO = string;

export type Accommodation = {
  id: string;
  slug: string;
  name: string;
  capacity: number;
  baseRate: number; // R$/noite, baixa temporada, dom–qui
};

export type Season = {
  name: string;
  startsOn: DateISO; // inclusivo
  endsOn: DateISO; // inclusivo (última noite)
  multiplier: number;
  minNights: number;
  priority: number;
};

export type PricingSettings = {
  weekendDays: number[]; // 0=dom ... 6=sáb
  weekendMultiplier: number;
  pixDiscount: number; // 0.08 = 8%
  depositRate: number; // 0.30 = 30%
  freeCancelDays: number;
  holdHours: number;
  maxGuests: number;
};

export type Coupon = {
  code: string;
  kind: "percent" | "cheapest_night_free";
  value: number | null;
  roomTypeSlugs: string[] | null;
  minNights: number | null;
  validFrom: DateISO | null;
  validTo: DateISO | null;
  ruleMessage: string | null;
  active: boolean;
};

export type PricingContext = {
  seasons: Season[];
  settings: PricingSettings;
  coupons: Coupon[];
};

export type Guests = { adults: number; children: number };

// -----------------------------------------------------------------------------
// Datas
// -----------------------------------------------------------------------------

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export function isISODate(value: string): boolean {
  if (!ISO_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function toUTC(date: DateISO): number {
  return Date.parse(`${date}T00:00:00Z`);
}

export function addDays(date: DateISO, days: number): DateISO {
  return new Date(toUTC(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: DateISO, checkOut: DateISO): number {
  return Math.round((toUTC(checkOut) - toUTC(checkIn)) / DAY_MS);
}

/** Noites da estadia (datas de início de cada noite). */
export function eachNight(checkIn: DateISO, checkOut: DateISO): DateISO[] {
  const n = nightsBetween(checkIn, checkOut);
  return Array.from({ length: Math.max(n, 0) }, (_, i) => addDays(checkIn, i));
}

export function dayOfWeek(date: DateISO): number {
  return new Date(toUTC(date)).getUTCDay();
}

/** Arredonda para reais inteiros, corrigindo imprecisão de ponto flutuante (1004,9999… → 1005). */
export function roundReais(value: number): number {
  return Math.round(Number(value.toFixed(2)));
}

// -----------------------------------------------------------------------------
// Preço por noite
// -----------------------------------------------------------------------------

/** Temporada que vale para a noite (a de maior prioridade, se houver sobreposição). */
export function seasonFor(date: DateISO, seasons: Season[]): Season | undefined {
  let best: Season | undefined;
  for (const s of seasons) {
    if (date >= s.startsOn && date <= s.endsOn && (!best || s.priority > best.priority)) {
      best = s;
    }
  }
  return best;
}

/** Preço da noite, arredondado para dezenas (540, 620, 700, 810). */
export function nightPrice(
  acc: Pick<Accommodation, "baseRate">,
  date: DateISO,
  ctx: Pick<PricingContext, "seasons" | "settings">,
): number {
  const season = seasonFor(date, ctx.seasons);
  const weekend = ctx.settings.weekendDays.includes(dayOfWeek(date))
    ? ctx.settings.weekendMultiplier
    : 1;
  return Math.round((acc.baseRate * (season?.multiplier ?? 1) * weekend) / 10) * 10;
}

/** Estadia mínima a partir de um check-in (usada no calendário antes da data de saída). */
export function minNightsFrom(checkIn: DateISO, seasons: Season[]): number {
  return seasonFor(checkIn, seasons)?.minNights ?? 1;
}

/** Estadia mínima exigida: a maior entre as temporadas de todas as noites da estadia. */
export function requiredMinNights(checkIn: DateISO, checkOut: DateISO, seasons: Season[]): number {
  return eachNight(checkIn, checkOut).reduce(
    (min, night) => Math.max(min, seasonFor(night, seasons)?.minNights ?? 1),
    1,
  );
}

// -----------------------------------------------------------------------------
// Cupons
// -----------------------------------------------------------------------------

export type CouponResult =
  | { code: string; applied: true; discount: number; message: string }
  | { code: string; applied: false; discount: 0; message: string };

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

/** Valida e calcula o desconto do cupom. Nunca lança: devolve a mensagem para exibir inline. */
export function applyCoupon(
  rawCode: string,
  acc: Pick<Accommodation, "slug">,
  checkIn: DateISO,
  perNight: number[],
  coupons: Coupon[],
): CouponResult {
  const code = normalizeCouponCode(rawCode);
  const fail = (message: string): CouponResult => ({ code, applied: false, discount: 0, message });

  const coupon = coupons.find((c) => c.code === code && c.active);
  if (!coupon) return fail("Cupom não encontrado");

  if ((coupon.validFrom && checkIn < coupon.validFrom) || (coupon.validTo && checkIn > coupon.validTo)) {
    return fail("Cupom fora do período de validade");
  }
  if (coupon.roomTypeSlugs?.length && !coupon.roomTypeSlugs.includes(acc.slug)) {
    return fail(coupon.ruleMessage ?? "Cupom não vale para esta acomodação");
  }
  if (coupon.minNights && perNight.length < coupon.minNights) {
    return fail(coupon.ruleMessage ?? `Cupom válido a partir de ${coupon.minNights} noites`);
  }

  const subtotal = perNight.reduce((a, b) => a + b, 0);
  if (coupon.kind === "percent") {
    const pct = coupon.value ?? 0;
    // Arredonda o preço final (690 × 0,85 = 586,5 → 587), não o desconto
    return {
      code,
      applied: true,
      discount: subtotal - roundReais(subtotal * (1 - pct)),
      message: `Cupom ${code}: ${Math.round(pct * 100)}% de desconto`,
    };
  }
  return {
    code,
    applied: true,
    discount: perNight.length ? Math.min(...perNight) : 0,
    message: `Cupom ${code}: a noite mais barata é cortesia`,
  };
}

// -----------------------------------------------------------------------------
// Cotação
// -----------------------------------------------------------------------------

export type Quote = {
  nights: number;
  perNight: { date: DateISO; price: number; season: string | null }[];
  subtotal: number;
  discount: number;
  /** Tarifa Flexível: total com cupom. */
  flex: number;
  /** Pix Antecipado: total Flexível com desconto Pix, em reais inteiros. */
  pix: number;
  pixSavings: number;
  /** Sinal da Flexível e restante no check-in. */
  deposit: number;
  balance: number;
  minNights: number;
  minNightsOk: boolean;
  coupon: CouponResult | null;
  /** Erros que impedem a reserva (cupom inválido não entra aqui). */
  errors: string[];
};

export function quote(
  acc: Accommodation,
  checkIn: DateISO,
  checkOut: DateISO,
  guests: Guests,
  couponCode: string | null | undefined,
  ctx: PricingContext,
  today?: DateISO,
): Quote {
  const errors: string[] = [];
  const validDates = isISODate(checkIn) && isISODate(checkOut) && checkOut > checkIn;

  if (!validDates) errors.push("Datas inválidas");
  else if (today && checkIn < today) errors.push("O check-in não pode ser no passado");

  const totalGuests = guests.adults + guests.children;
  if (guests.adults < 1) errors.push("É preciso ao menos 1 adulto");
  if (totalGuests > ctx.settings.maxGuests) {
    errors.push(`Reservas online são para até ${ctx.settings.maxGuests} pessoas`);
  } else if (totalGuests > acc.capacity) {
    errors.push(`${acc.name} acomoda até ${acc.capacity} pessoas`);
  }

  const nightsList = validDates ? eachNight(checkIn, checkOut) : [];
  const perNight = nightsList.map((date) => ({
    date,
    price: nightPrice(acc, date, ctx),
    season: seasonFor(date, ctx.seasons)?.name ?? null,
  }));
  const prices = perNight.map((n) => n.price);
  const subtotal = prices.reduce((a, b) => a + b, 0);

  const minNights = validDates ? requiredMinNights(checkIn, checkOut, ctx.seasons) : 1;
  const minNightsOk = nightsList.length >= minNights;
  if (validDates && !minNightsOk) {
    errors.push(`Estadia mínima de ${minNights} noites para essas datas`);
  }

  const coupon =
    couponCode && couponCode.trim() && validDates
      ? applyCoupon(couponCode, acc, checkIn, prices, ctx.coupons)
      : null;
  const discount = coupon?.applied ? Math.min(coupon.discount, subtotal) : 0;

  const flex = subtotal - discount;
  const pix = roundReais(flex * (1 - ctx.settings.pixDiscount));
  const deposit = roundReais(flex * ctx.settings.depositRate);

  return {
    nights: nightsList.length,
    perNight,
    subtotal,
    discount,
    flex,
    pix,
    pixSavings: flex - pix,
    deposit,
    balance: flex - deposit,
    minNights,
    minNightsOk,
    coupon,
    errors,
  };
}
