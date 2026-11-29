import { formatDate, formatReais as formatBRL } from "./format";

export type WaKind = "geral" | "grupo" | "duvidas" | "localizacao" | "pedido";

export type BookingMessage = {
  code: string;
  guestName: string;
  roomName: string;
  rate: "flex" | "pix";
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  total: number;
  deposit: number;
  balance: number;
  coupon?: string | null;
  arrival?: string | null;
  notes?: string | null;
};

const contextual: Record<Exclude<WaKind, "pedido">, string> = {
  geral: "Olá! Vim pelo site e gostaria de mais informações.",
  grupo: "Olá! Vim pelo site e gostaria de um orçamento para um grupo.",
  duvidas: "Olá! Vim pelo site e gostaria de tirar algumas dúvidas antes de reservar.",
  localizacao: "Olá! Vim pelo site e gostaria de saber como chegar à pousada.",
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Texto do pedido enviado pelo hóspede (sem confirmação: a pousada responde). */
export function bookingMessage(b: BookingMessage): string {
  const people = [plural(b.adults, "adulto", "adultos")];
  if (b.children) people.push(plural(b.children, "criança", "crianças"));

  const payment =
    b.rate === "pix"
      ? `💳 Pagamento integral via Pix (${formatBRL(b.total)})`
      : `💳 Sinal de 30% via Pix (${formatBRL(b.deposit)}) + ${formatBRL(b.balance)} no check-in`;

  const lines = [
    "Olá! Quero solicitar uma reserva pelo site 🌴",
    "",
    `🔖 Pedido: ${b.code}`,
    `👤 ${b.guestName}`,
    `🛏️ ${b.roomName}`,
    `🏷️ ${b.rate === "pix" ? "Pix Antecipado" : "Tarifa Flexível"}`,
    `📅 ${formatDate(b.checkIn)} → ${formatDate(b.checkOut)} (${plural(b.nights, "noite", "noites")})`,
    `👥 ${people.join(" e ")}`,
    `💰 Total: ${formatBRL(b.total)}${b.coupon ? ` (cupom ${b.coupon})` : ""}`,
    payment,
  ];
  if (b.arrival) lines.push(`🕒 Chegada prevista: ${b.arrival}`);
  if (b.notes) lines.push(`📝 ${b.notes}`);
  lines.push("", "Tem disponibilidade?");
  return lines.join("\n");
}

function phone(): string {
  const n = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (!n) throw new Error("Defina NEXT_PUBLIC_WHATSAPP_NUMBER");
  return n;
}

/** Link wa.me com a mensagem certa para cada contexto do site. */
export function waLink(kind: "pedido", payload: BookingMessage): string;
export function waLink(kind: Exclude<WaKind, "pedido">): string;
export function waLink(kind: WaKind, payload?: BookingMessage): string {
  const text = kind === "pedido" ? bookingMessage(payload!) : contextual[kind];
  return `https://wa.me/${phone()}?text=${encodeURIComponent(text)}`;
}
