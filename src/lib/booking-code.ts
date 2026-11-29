// Sem 0/O e 1/I para o código ser fácil de ditar no WhatsApp
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Código do pedido: prefixo + 5 caracteres (ex.: CSM-9TFJK). */
export function generateBookingCode(prefix: string, length = 5): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  const body = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${prefix.toUpperCase()}-${body}`;
}

export const BOOKING_CODE_RE = /^[A-Z0-9]{2,6}-[A-HJ-NP-Z2-9]{5}$/;
