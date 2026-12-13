const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(value: number) {
  return currency.format(value);
}

/** Formata uma data "YYYY-MM-DD" sem conversão de fuso. */
export function formatDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export const reservationStatusLabel = {
  pending: "Aguardando aprovação",
  deposit_paid: "Sinal pago",
  confirmed: "Confirmada",
  checked_in: "Check-in",
  checked_out: "Check-out",
  cancelled: "Cancelada",
  rejected: "Recusada",
  expired: "Expirada",
} as const;

export const roomStatusLabel = {
  available: "Disponível",
  maintenance: "Manutenção",
  inactive: "Inativo",
} as const;

/** Data de hoje em São Paulo, no formato YYYY-MM-DD. */
export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

/** Número de noites entre duas datas YYYY-MM-DD. */
export function nightsBetween(checkIn: string, checkOut: string) {
  return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000);
}

const reais = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Valor em reais sem centavos quando inteiro (R$ 1.620, R$ 437,40). */
export function formatReais(value: number) {
  return reais.format(value);
}

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  dateStyle: "short",
  timeStyle: "short",
});

/** Data e hora em São Paulo (29/11/2026, 16:30). */
export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso));
}
