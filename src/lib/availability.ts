/**
 * Disponibilidade (funções puras). A leitura do banco fica em src/lib/booking-server.ts.
 */
import {
  type Accommodation,
  type DateISO,
  type PricingContext,
  addDays,
  eachNight,
  minNightsFrom,
  nightPrice,
} from "./pricing";

export type Unit = { id: string; roomTypeId: string; number: string };

/** Reserva que ocupa o quarto (check-out exclusivo). */
export type Occupancy = { roomId: string; checkIn: DateISO; checkOut: DateISO };

/** Unidade ocupada na noite? (check_in ≤ noite < check_out) */
function isBusy(roomId: string, night: DateISO, occupied: Occupancy[]) {
  return occupied.some((o) => o.roomId === roomId && o.checkIn <= night && night < o.checkOut);
}

/** Unidades do tipo livres em TODAS as noites da estadia, em ordem de número. */
export function freeUnitsForStay(
  roomTypeId: string,
  units: Unit[],
  occupied: Occupancy[],
  checkIn: DateISO,
  checkOut: DateISO,
): Unit[] {
  const nights = eachNight(checkIn, checkOut);
  return units
    .filter((u) => u.roomTypeId === roomTypeId)
    .filter((u) => nights.every((n) => !isBusy(u.id, n, occupied)))
    .sort((a, b) => a.number.localeCompare(b.number, "pt-BR", { numeric: true }));
}

export type CalendarDay = {
  date: DateISO;
  /** Menor preço da noite entre as acomodações livres que comportam os hóspedes. */
  minPrice: number | null;
  soldOut: boolean;
  /** Estadia mínima se o check-in for nesta data. */
  minNights: number;
  season: string | null;
};

/** Dias do calendário no intervalo [from, to). */
export function buildCalendar(
  accommodations: Accommodation[],
  units: Unit[],
  occupied: Occupancy[],
  from: DateISO,
  to: DateISO,
  guests: number,
  ctx: PricingContext,
): CalendarDay[] {
  const eligible = accommodations.filter((a) => a.capacity >= guests);
  const days: CalendarDay[] = [];

  for (let date = from; date < to; date = addDays(date, 1)) {
    let minPrice: number | null = null;
    for (const acc of eligible) {
      const hasFreeUnit = units.some((u) => u.roomTypeId === acc.id && !isBusy(u.id, date, occupied));
      if (!hasFreeUnit) continue;
      const price = nightPrice(acc, date, ctx);
      if (minPrice === null || price < minPrice) minPrice = price;
    }
    const season = ctx.seasons
      .filter((s) => date >= s.startsOn && date <= s.endsOn)
      .sort((a, b) => b.priority - a.priority)[0];
    days.push({
      date,
      minPrice,
      soldOut: minPrice === null,
      minNights: minNightsFrom(date, ctx.seasons),
      season: season?.name ?? null,
    });
  }
  return days;
}
