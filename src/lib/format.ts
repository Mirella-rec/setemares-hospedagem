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
  pending: "Pendente",
  confirmed: "Confirmada",
  checked_in: "Check-in",
  checked_out: "Check-out",
  cancelled: "Cancelada",
} as const;

export const roomStatusLabel = {
  available: "Disponível",
  maintenance: "Manutenção",
  inactive: "Inativo",
} as const;
