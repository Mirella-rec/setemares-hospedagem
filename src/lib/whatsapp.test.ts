import { beforeAll, describe, expect, it } from "vitest";
import { BOOKING_CODE_RE, generateBookingCode } from "./booking-code";
import { bookingMessage, waLink } from "./whatsapp";

beforeAll(() => {
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER = "+55 13 99614-0472";
});

const base = {
  code: "CSM-9TFJK",
  guestName: "Maria Souza",
  roomName: "Vista Mar",
  rate: "flex" as const,
  checkIn: "2026-12-08",
  checkOut: "2026-12-11",
  nights: 3,
  adults: 2,
  children: 0,
  total: 1620,
  deposit: 486,
  balance: 1134,
};

describe("bookingMessage", () => {
  it("monta o pedido da tarifa Flexível", () => {
    const text = bookingMessage(base);
    expect(text).toContain("🔖 Pedido: CSM-9TFJK");
    expect(text).toContain("08/12/2026 → 11/12/2026 (3 noites)");
    expect(text).toContain("👥 2 adultos");
    expect(text).toMatch(/Total: R\$\s1\.620/);
    expect(text).toMatch(/Sinal de 30% via Pix \(R\$\s486\) \+ R\$\s1\.134 no check-in/);
    expect(text).not.toContain("Chegada");
  });

  it("Pix Antecipado, crianças, cupom, chegada e pedidos especiais", () => {
    const text = bookingMessage({
      ...base,
      rate: "pix",
      total: 1490,
      children: 1,
      coupon: "DIRETO10",
      arrival: "16h às 18h",
      notes: "Aniversário",
    });
    expect(text).toContain("Pix Antecipado");
    expect(text).toContain("2 adultos e 1 criança");
    expect(text).toMatch(/Pagamento integral via Pix \(R\$\s1\.490\)/);
    expect(text).toContain("(cupom DIRETO10)");
    expect(text).toContain("Chegada prevista: 16h às 18h");
    expect(text).toContain("📝 Aniversário");
  });
});

describe("waLink", () => {
  it("usa só os dígitos do número e codifica a mensagem", () => {
    const url = waLink("geral");
    expect(url.startsWith("https://wa.me/5513996140472?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1])).toContain("mais informações");
  });

  it("gera o link do pedido", () => {
    expect(decodeURIComponent(waLink("pedido", base))).toContain("CSM-9TFJK");
  });
});

describe("generateBookingCode", () => {
  it("prefixo + 5 caracteres sem ambíguos", () => {
    for (let i = 0; i < 200; i++) {
      const code = generateBookingCode("csm");
      expect(code).toMatch(BOOKING_CODE_RE);
      expect(code.startsWith("CSM-")).toBe(true);
    }
  });
});
