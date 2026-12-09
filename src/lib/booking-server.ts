import "server-only";
import { type CalendarDay, type Occupancy, buildCalendar, freeUnitsForStay } from "./availability";
import { generateBookingCode } from "./booking-code";
import type { BookingRequest, QuoteRequest } from "./booking-schemas";
import { getCatalog } from "./catalog";
import { todayISO } from "./format";
import { type CouponResult, type Quote, normalizeCouponCode, quote } from "./pricing";
import { createAdminClient } from "./supabase/admin";
import { type BookingMessage, waLink } from "./whatsapp";

const BLOCKING = ["pending", "deposit_paid", "confirmed", "checked_in"] as const;

export class BookingError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: "invalid" | "sold_out" | "rate_limited" | "not_found" | "server",
  ) {
    super(message);
  }
}

/** Reservas que ocupam quartos no intervalo [from, to). Pedidos vencidos não contam. */
export async function getOccupancy(from: string, to: string): Promise<Occupancy[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("reservations")
    .select("room_id, check_in, check_out, status, expires_at")
    .in("status", BLOCKING)
    .lt("check_in", to)
    .gt("check_out", from);
  if (error) throw new BookingError("Erro ao consultar a disponibilidade", 500, "server");

  const now = Date.now();
  return data
    .filter((r) => !(r.status === "pending" && r.expires_at && Date.parse(r.expires_at) < now))
    .map((r) => ({ roomId: r.room_id, checkIn: r.check_in, checkOut: r.check_out }));
}

export async function getCalendar(from: string, to: string, guests: number): Promise<CalendarDay[]> {
  const [catalog, occupied] = await Promise.all([getCatalog(), getOccupancy(from, to)]);
  return buildCalendar(catalog.accommodations, catalog.units, occupied, from, to, guests, catalog.ctx);
}

// -----------------------------------------------------------------------------
// Cotação para o modal
// -----------------------------------------------------------------------------

export type QuoteOption = {
  slug: string;
  name: string;
  capacity: number;
  description: string | null;
  beds: string | null;
  areaM2: number | null;
  highlight: string | null;
  badge: string | null;
  photo: string | null;
  available: boolean;
  /** Unidades que a acomodação tem no total e quantas estão livres nas datas. */
  units: number;
  unitsLeft: number;
  /** Motivo de indisponibilidade/bloqueio (capacidade, estadia mínima, esgotado). */
  reason: string | null;
  quote: Pick<
    Quote,
    "nights" | "perNight" | "subtotal" | "discount" | "flex" | "pix" | "pixSavings" | "deposit" | "balance"
  >;
  coupon: CouponResult | null;
};

export type QuoteResponse = {
  checkIn: string;
  checkOut: string;
  nights: number;
  minNights: number;
  options: QuoteOption[];
  /** Resumo do cupom para exibir uma única mensagem. */
  coupon: { code: string; applied: boolean; message: string } | null;
  settings: { depositRate: number; pixDiscount: number; freeCancelDays: number; holdHours: number };
};

export async function getQuoteOptions(req: QuoteRequest): Promise<QuoteResponse> {
  const [catalog, occupied] = await Promise.all([getCatalog(), getOccupancy(req.checkIn, req.checkOut)]);
  const today = todayISO();
  const guests = { adults: req.adults, children: req.children };

  const options = catalog.accommodations.map((acc): QuoteOption => {
    const q = quote(acc, req.checkIn, req.checkOut, guests, req.coupon, catalog.ctx, today);
    const free = freeUnitsForStay(acc.id, catalog.units, occupied, req.checkIn, req.checkOut);
    const reason = q.errors[0] ?? (free.length === 0 ? "Indisponível nessas datas" : null);
    return {
      slug: acc.slug,
      name: acc.name,
      capacity: acc.capacity,
      description: acc.description,
      beds: acc.beds,
      areaM2: acc.areaM2,
      highlight: acc.highlight,
      badge: acc.badge,
      photo: acc.photos[0] ?? null,
      available: reason === null,
      units: acc.units,
      unitsLeft: free.length,
      reason,
      quote: {
        nights: q.nights,
        perNight: q.perNight,
        subtotal: q.subtotal,
        discount: q.discount,
        flex: q.flex,
        pix: q.pix,
        pixSavings: q.pixSavings,
        deposit: q.deposit,
        balance: q.balance,
      },
      coupon: q.coupon,
    };
  });

  // Mensagem única: sucesso se o cupom valeu em alguma acomodação; senão o primeiro motivo
  const couponResults = options.map((o) => o.coupon).filter((c): c is CouponResult => c !== null);
  const applied = couponResults.find((c) => c.applied);
  const coupon = couponResults.length
    ? (applied ?? couponResults[0])
    : null;

  const first = quote(catalog.accommodations[0], req.checkIn, req.checkOut, guests, null, catalog.ctx);
  return {
    checkIn: req.checkIn,
    checkOut: req.checkOut,
    nights: first.nights,
    minNights: first.minNights,
    options,
    coupon: coupon && { code: coupon.code, applied: coupon.applied, message: coupon.message },
    settings: {
      depositRate: catalog.ctx.settings.depositRate,
      pixDiscount: catalog.ctx.settings.pixDiscount,
      freeCancelDays: catalog.ctx.settings.freeCancelDays,
      holdHours: catalog.ctx.settings.holdHours,
    },
  };
}

// -----------------------------------------------------------------------------
// Pedido
// -----------------------------------------------------------------------------

export type BookingResponse = {
  code: string;
  expiresAt: string;
  waUrl: string;
  summary: BookingMessage;
};

const MAX_OPEN_REQUESTS_PER_CONTACT = 2;

export async function createBooking(req: BookingRequest): Promise<BookingResponse> {
  const db = createAdminClient();
  const catalog = await getCatalog();

  const acc = catalog.accommodations.find((a) => a.slug === req.roomType);
  if (!acc) throw new BookingError("Acomodação não encontrada", 404, "not_found");

  // Preço SEMPRE recalculado aqui; valores vindos do navegador são ignorados
  const q = quote(
    acc,
    req.checkIn,
    req.checkOut,
    { adults: req.adults, children: req.children },
    req.coupon,
    catalog.ctx,
    todayISO(),
  );
  if (q.errors.length) throw new BookingError(q.errors[0], 422, "invalid");
  const couponCode = q.coupon?.applied ? q.coupon.code : null;

  // Libera pedidos vencidos antes de procurar quarto (o cron roda a cada 5 min)
  await db.rpc("expire_stale_reservations");

  // Disponibilidade antes de gravar qualquer coisa
  const occupied = await getOccupancy(req.checkIn, req.checkOut);
  const free = freeUnitsForStay(acc.id, catalog.units, occupied, req.checkIn, req.checkOut);
  if (!free.length) {
    throw new BookingError("Essas datas acabaram de ser reservadas. Escolha outras datas ou outra acomodação.", 409, "sold_out");
  }

  // Hóspede: reaproveita pelo e-mail, se já existir
  const email = req.email.toLowerCase();
  const { data: existing } = await db
    .from("guests")
    .select("id")
    .ilike("email", email.replace(/[%_\\]/g, "\\$&"))
    .is("profile_id", null)
    .limit(1)
    .maybeSingle();

  let guestId = existing?.id;
  if (guestId) {
    const { count } = await db
      .from("reservations")
      .select("id", { count: "exact", head: true })
      .eq("guest_id", guestId)
      .eq("source", "site")
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString());
    if ((count ?? 0) >= MAX_OPEN_REQUESTS_PER_CONTACT) {
      throw new BookingError(
        "Você já tem pedidos aguardando confirmação. Fale com a gente pelo WhatsApp.",
        429,
        "rate_limited",
      );
    }
  } else {
    const { data, error } = await db
      .from("guests")
      .insert({ full_name: req.name, email, phone: req.whatsapp })
      .select("id")
      .single();
    if (error) throw new BookingError("Não foi possível registrar o pedido", 500, "server");
    guestId = data.id;
  }

  const total = req.rate === "pix" ? q.pix : q.flex;
  const deposit = req.rate === "pix" ? q.pix : q.deposit;
  const balance = req.rate === "pix" ? 0 : q.balance;
  const expiresAt = new Date(Date.now() + catalog.ctx.settings.holdHours * 3_600_000).toISOString();
  const prefix = process.env.BOOKING_CODE_PREFIX || "CSM";
  const notes = req.notes || null;

  // Tenta as unidades livres; a exclusion constraint resolve corridas entre pedidos simultâneos
  for (const unit of free) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = generateBookingCode(prefix);
      const { error } = await db.from("reservations").insert({
        code,
        room_id: unit.id,
        guest_id: guestId,
        check_in: req.checkIn,
        check_out: req.checkOut,
        adults: req.adults,
        children: req.children,
        total_amount: total,
        discount: q.discount + (req.rate === "pix" ? q.pixSavings : 0),
        deposit,
        rate: req.rate,
        coupon_code: couponCode,
        price_breakdown: {
          perNight: q.perNight,
          subtotal: q.subtotal,
          couponDiscount: q.discount,
          flex: q.flex,
          pix: q.pix,
          deposit: q.deposit,
          balance: q.balance,
        },
        status: "pending",
        source: "site",
        expires_at: expiresAt,
        arrival_window: req.arrival ?? null,
        notes,
      });

      if (!error) {
        const summary: BookingMessage = {
          code,
          guestName: req.name,
          roomName: acc.name,
          rate: req.rate,
          checkIn: req.checkIn,
          checkOut: req.checkOut,
          nights: q.nights,
          adults: req.adults,
          children: req.children,
          total,
          deposit,
          balance,
          coupon: couponCode,
          arrival: req.arrival ?? null,
          notes,
        };
        return { code, expiresAt, waUrl: waLink("pedido", summary), summary };
      }
      if (error.code === "23505") continue; // código repetido: gera outro
      if (error.code === "23P01") break; // unidade acabou de ser ocupada: tenta a próxima
      throw new BookingError("Não foi possível registrar o pedido", 500, "server");
    }
  }

  throw new BookingError("Essas datas acabaram de ser reservadas. Escolha outras datas ou outra acomodação.", 409, "sold_out");
}

/** Normaliza o cupom vindo da URL/formulário. */
export function cleanCoupon(code: string | undefined | null) {
  const c = code ? normalizeCouponCode(code) : "";
  return c || undefined;
}
