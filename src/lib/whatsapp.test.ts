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
  checkIn: "2026-12-08",
  checkOut: "2026-12-11",
  nights: 3,
  adults: 2,
  children: 0,
  total: 1620,
};

describe("bookingMessage", () => {
  it("monta o pedido com total único", () => {
    const text = bookingMessage(base);
    expect(text).toContain("🔖 Pedido: CSM-9TFJK");
    expect(text).toContain("08/12/2026 → 11/12/2026 (3 noites)");
    expect(text).toContain("👥 2 adultos");
    expect(text).toMatch(/Total: R\$\s1\.620/);
    expect(text).toContain("Pagamento combinado por aqui (Pix)");
    expect(text).not.toMatch(/Flexível|Antecipado|Sinal/);
    expect(text).not.toContain("Chegada");
  });

  it("crianças, chegada e pedidos especiais", () => {
    const text = bookingMessage({
      ...base,
      total: 1490,
      children: 1,
      arrival: "16h às 18h",
      notes: "Aniversário",
    });
    expect(text).toContain("2 adultos e 1 criança");
    expect(text).toMatch(/Total: R\$\s1\.490/);
    expect(text).not.toContain("cupom");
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
