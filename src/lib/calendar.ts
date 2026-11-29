/**
 * Lógica pura do calendário de reservas (sem React).
 */
import type { CalendarDay } from "./availability";
import { type DateISO, addDays, dayOfWeek, nightsBetween } from "./pricing";

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const WEEKDAY_INITIALS = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Estadia máxima selecionável no calendário (acima disso, falar pelo WhatsApp). */
export const MAX_NIGHTS = 30;

export function monthStart(date: DateISO): DateISO {
  return `${date.slice(0, 7)}-01`;
}

export function addMonths(month: DateISO, n: number): DateISO {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}-01`;
}

export function monthLabel(month: DateISO): string {
  const [y, m] = month.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Semanas do mês (domingo primeiro); células fora do mês são null. */
export function monthGrid(month: DateISO): (DateISO | null)[][] {
  const first = monthStart(month);
  const next = addMonths(first, 1);
  const cells: (DateISO | null)[] = Array(dayOfWeek(first)).fill(null);
  for (let d = first; d < next; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** "ter, 8 dez" */
export function shortDate(date: DateISO): string {
  const [, m, d] = date.split("-").map(Number);
  return `${WEEKDAYS_SHORT[dayOfWeek(date)]}, ${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** "08/12/2026" */
export function brDate(date: DateISO): string {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

/** "terça-feira, 8 de dezembro" */
export function longDate(date: DateISO): string {
  const [, m, d] = date.split("-").map(Number);
  return `${WEEKDAYS[dayOfWeek(date)]}, ${d} de ${MONTHS[m - 1]}`;
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export function guestsLabel(adults: number, children: number) {
  const parts = [plural(adults, "adulto", "adultos")];
  if (children) parts.push(plural(children, "criança", "crianças"));
  return parts.join(", ");
}

export type DayMap = Map<DateISO, CalendarDay>;

/**
 * Janela de check-out válida a partir do check-in:
 * - mínimo: estadia mínima da temporada do check-in;
 * - máximo: a primeira noite esgotada depois do check-in (sair nesse dia é possível),
 *   limitado a MAX_NIGHTS.
 */
export function checkoutWindow(checkIn: DateISO, days: DayMap): { min: DateISO; max: DateISO } {
  const minNights = days.get(checkIn)?.minNights ?? 1;
  let max = addDays(checkIn, MAX_NIGHTS);
  for (let d = addDays(checkIn, 1); d < max; d = addDays(d, 1)) {
    if (days.get(d)?.soldOut) {
      max = d;
      break;
    }
  }
  return { min: addDays(checkIn, minNights), max };
}

export type DayState = {
  disabled: boolean;
  /** Motivo exibido como dica (estadia mínima, esgotado…). */
  reason: string | null;
  isCheckIn: boolean;
  isCheckOut: boolean;
  inRange: boolean;
  isToday: boolean;
  isPast: boolean;
  soldOut: boolean;
  price: number | null;
  high: boolean;
};

/** Estado de um dia considerando a etapa da seleção (escolhendo check-in ou check-out). */
export function dayState(
  date: DateISO,
  today: DateISO,
  days: DayMap,
  checkIn: DateISO | null,
  checkOut: DateISO | null,
): DayState {
  const info = days.get(date);
  const isPast = date < today;
  const soldOut = info?.soldOut ?? false;
  const choosingCheckOut = Boolean(checkIn && !checkOut);

  let disabled = isPast;
  let reason: string | null = isPast ? "Data passada" : null;

  if (!isPast && choosingCheckOut && checkIn && date > checkIn) {
    const win = checkoutWindow(checkIn, days);
    if (date < win.min) {
      disabled = true;
      reason = `Mínimo de ${nightsBetween(checkIn, win.min)} noites a partir de ${shortDate(checkIn)}`;
    } else if (date > win.max) {
      disabled = true;
      reason = "Há noites esgotadas no caminho";
    }
  } else if (!isPast && soldOut) {
    // Um dia esgotado não pode ser check-in (mas pode ser check-out, tratado acima)
    disabled = true;
    reason = "Esgotado";
  }

  return {
    disabled,
    reason,
    isCheckIn: date === checkIn,
    isCheckOut: date === checkOut,
    inRange: Boolean(checkIn && checkOut && date > checkIn && date < checkOut),
    isToday: date === today,
    isPast,
    soldOut,
    price: info?.minPrice ?? null,
    high: Boolean(info?.season),
  };
}

/** Próxima seleção após o clique num dia. */
export function nextSelection(
  date: DateISO,
  checkIn: DateISO | null,
  checkOut: DateISO | null,
): { checkIn: DateISO; checkOut: DateISO | null } {
  if (!checkIn || checkOut || date <= checkIn) return { checkIn: date, checkOut: null };
  return { checkIn, checkOut: date };
}
