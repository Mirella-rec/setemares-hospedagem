import { describe, expect, it } from "vitest";
import {
  type Accommodation,
  type Coupon,
  type PricingContext,
  applyCoupon,
  dayOfWeek,
  eachNight,
  isISODate,
  minNightsFrom,
  nightPrice,
  quote,
  requiredMinNights,
} from "./pricing";

// Valores do documento de especificação
const jardim: Accommodation = { id: "j", slug: "jardim", name: "Bangalô Jardim", capacity: 3, baseRate: 540 };
const master: Accommodation = { id: "m", slug: "suite-master", name: "Suíte Master", capacity: 2, baseRate: 690 };
const standard: Accommodation = { id: "s", slug: "standard", name: "Standard", capacity: 2, baseRate: 280 };

const coupon = (c: Partial<Coupon> & Pick<Coupon, "code" | "kind">): Coupon => ({
  value: null,
  roomTypeSlugs: null,
  minNights: null,
  validFrom: null,
  validTo: null,
  ruleMessage: null,
  active: true,
  ...c,
});

const ctx: PricingContext = {
  seasons: [
    { name: "Alta", startsOn: "2026-12-15", endsOn: "2027-03-05", multiplier: 1.3, minNights: 3, priority: 1 },
    { name: "Réveillon", startsOn: "2026-12-29", endsOn: "2027-01-01", multiplier: 1.3, minNights: 4, priority: 2 },
  ],
  settings: {
    weekendDays: [5, 6],
    weekendMultiplier: 1.15,
    pixDiscount: 0.08,
    depositRate: 0.3,
    freeCancelDays: 15,
    holdHours: 2,
    maxGuests: 4,
  },
  coupons: [
    coupon({ code: "DIRETO10", kind: "percent", value: 0.1 }),
    coupon({
      code: "LUADEMEL",
      kind: "percent",
      value: 0.15,
      roomTypeSlugs: ["suite-master"],
      ruleMessage: "Cupom válido só para a Suíte Master",
    }),
    coupon({
      code: "FIQUE5",
      kind: "cheapest_night_free",
      minNights: 5,
      ruleMessage: "Cupom válido para estadias a partir de 5 noites",
    }),
    coupon({ code: "NATAL", kind: "percent", value: 0.05, validFrom: "2026-12-20", validTo: "2026-12-26" }),
    coupon({ code: "VELHO", kind: "percent", value: 0.2, active: false }),
  ],
};

const twoAdults = { adults: 2, children: 0 };

describe("datas", () => {
  it("valida datas ISO reais", () => {
    expect(isISODate("2026-12-08")).toBe(true);
    expect(isISODate("2026-02-30")).toBe(false);
    expect(isISODate("08/12/2026")).toBe(false);
  });

  it("lista as noites com check-out exclusivo", () => {
    expect(eachNight("2026-12-30", "2027-01-02")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(eachNight("2026-12-08", "2026-12-08")).toEqual([]);
  });

  it("calcula o dia da semana em UTC", () => {
    expect(dayOfWeek("2026-12-08")).toBe(2); // terça
    expect(dayOfWeek("2026-12-11")).toBe(5); // sexta
  });
});

describe("nightPrice", () => {
  it("baixa temporada, dia de semana = tarifa base", () => {
    expect(nightPrice(jardim, "2026-12-08", ctx)).toBe(540);
  });

  it("fim de semana (sexta e sábado) +15%, arredondado à dezena", () => {
    expect(nightPrice(jardim, "2026-12-11", ctx)).toBe(620); // 621
    expect(nightPrice(jardim, "2026-12-12", ctx)).toBe(620);
    expect(nightPrice(jardim, "2026-12-13", ctx)).toBe(540); // domingo
    expect(nightPrice(standard, "2026-12-11", ctx)).toBe(320); // 322
  });

  it("alta temporada +30%, e combinada com fim de semana", () => {
    expect(nightPrice(jardim, "2026-12-15", ctx)).toBe(700); // 702
    expect(nightPrice(jardim, "2026-12-18", ctx)).toBe(810); // 807,3
  });

  it("vira a temporada nos limites (inclusivos)", () => {
    expect(nightPrice(jardim, "2026-12-14", ctx)).toBe(540);
    expect(nightPrice(jardim, "2027-03-04", ctx)).toBe(700); // quinta, último dia útil da alta
    expect(nightPrice(jardim, "2027-03-05", ctx)).toBe(810); // sexta, última noite da alta
    expect(nightPrice(jardim, "2027-03-06", ctx)).toBe(620); // sábado, já na baixa
  });
});

describe("estadia mínima", () => {
  it("a partir do check-in", () => {
    expect(minNightsFrom("2026-12-08", ctx.seasons)).toBe(1);
    expect(minNightsFrom("2026-12-20", ctx.seasons)).toBe(3);
    expect(minNightsFrom("2026-12-29", ctx.seasons)).toBe(4);
  });

  it("usa a maior exigência entre as noites da estadia", () => {
    expect(requiredMinNights("2026-12-13", "2026-12-16", ctx.seasons)).toBe(3); // entra na alta
    expect(requiredMinNights("2026-12-27", "2026-12-30", ctx.seasons)).toBe(4); // pega o Réveillon
    expect(requiredMinNights("2026-12-08", "2026-12-10", ctx.seasons)).toBe(1);
  });

  it("bloqueia a cotação abaixo do mínimo", () => {
    const q = quote(jardim, "2026-12-15", "2026-12-17", twoAdults, null, ctx);
    expect(q.minNightsOk).toBe(false);
    expect(q.minNights).toBe(3);
    expect(q.errors).toContain("Estadia mínima de 3 noites para essas datas");
  });

  it("Réveillon exige 4 noites", () => {
    expect(quote(jardim, "2026-12-28", "2026-12-31", twoAdults, null, ctx).minNightsOk).toBe(false);
    const ok = quote(jardim, "2026-12-29", "2027-01-02", twoAdults, null, ctx);
    expect(ok.minNightsOk).toBe(true);
    expect(ok.errors).toEqual([]);
  });
});

describe("quote", () => {
  it("bate com o exemplo do documento (3 noites, R$ 1.620)", () => {
    const q = quote(jardim, "2026-12-08", "2026-12-11", twoAdults, null, ctx);
    expect(q.nights).toBe(3);
    expect(q.perNight.map((n) => n.price)).toEqual([540, 540, 540]);
    expect(q.flex).toBe(1620);
    expect(q.pix).toBe(1490); // 1620 × 0,92 = 1490,4
    expect(q.pixSavings).toBe(130);
    expect(q.deposit).toBe(486);
    expect(q.balance).toBe(1134);
    expect(q.errors).toEqual([]);
  });

  it("soma noites de temporadas diferentes", () => {
    const q = quote(jardim, "2026-12-13", "2026-12-16", twoAdults, null, ctx);
    expect(q.perNight.map((n) => n.price)).toEqual([540, 540, 700]);
    expect(q.perNight.map((n) => n.season)).toEqual([null, null, "Alta"]);
    expect(q.subtotal).toBe(1780);
  });

  it("rejeita datas inválidas e check-in no passado", () => {
    expect(quote(jardim, "2026-12-11", "2026-12-08", twoAdults, null, ctx).errors).toContain("Datas inválidas");
    expect(quote(jardim, "2026-02-30", "2026-03-02", twoAdults, null, ctx).errors).toContain("Datas inválidas");
    expect(
      quote(jardim, "2026-12-08", "2026-12-11", twoAdults, null, ctx, "2026-12-09").errors,
    ).toContain("O check-in não pode ser no passado");
  });

  it("respeita a capacidade do quarto e o máximo da reserva", () => {
    expect(quote(jardim, "2026-12-08", "2026-12-11", { adults: 2, children: 1 }, null, ctx).errors).toEqual([]);
    expect(quote(jardim, "2026-12-08", "2026-12-11", { adults: 2, children: 2 }, null, ctx).errors).toContain(
      "Bangalô Jardim acomoda até 3 pessoas",
    );
    expect(quote(jardim, "2026-12-08", "2026-12-11", { adults: 3, children: 2 }, null, ctx).errors).toContain(
      "Reservas online são para até 4 pessoas",
    );
    expect(quote(jardim, "2026-12-08", "2026-12-11", { adults: 0, children: 2 }, null, ctx).errors).toContain(
      "É preciso ao menos 1 adulto",
    );
  });
});

describe("arredondamento", () => {
  it("roundReais corrige ponto flutuante", async () => {
    const { roundReais } = await import("./pricing");
    expect(roundReais(690 * 0.85)).toBe(587);
    expect(roundReais(1.005 * 1000)).toBe(1005); // 1004,9999…
    expect(roundReais(1490.4)).toBe(1490);
  });
});

describe("cupons", () => {
  it("DIRETO10: 10% sobre o total, e o Pix incide depois do cupom", () => {
    const q = quote(jardim, "2026-12-08", "2026-12-11", twoAdults, "direto10", ctx);
    expect(q.coupon?.applied).toBe(true);
    expect(q.discount).toBe(162); // 1620 × 0,9 = 1458
    expect(q.flex).toBe(1458);
    expect(q.pix).toBe(1341); // 1458 × 0,92 = 1341,36
    expect(q.deposit).toBe(437); // 437,4
    expect(q.balance).toBe(1021);
  });

  it("LUADEMEL: só na Suíte Master", () => {
    const ok = quote(master, "2026-12-08", "2026-12-09", twoAdults, "LUADEMEL", ctx);
    expect(ok.coupon?.applied).toBe(true);
    expect(ok.flex).toBe(587); // 690 × 0,85 = 586,5 → 587 (arredonda o preço final)
    expect(ok.discount).toBe(103);

    const no = quote(jardim, "2026-12-08", "2026-12-11", twoAdults, "LUADEMEL", ctx);
    expect(no.coupon).toMatchObject({ applied: false, message: "Cupom válido só para a Suíte Master" });
    expect(no.flex).toBe(1620); // nada muda
    expect(no.errors).toEqual([]); // cupom inválido não bloqueia a reserva
  });

  it("FIQUE5: noite mais barata grátis a partir de 5 noites", () => {
    // seg a sex: 540 × 4 + 620 (sexta)
    const q = quote(jardim, "2026-12-07", "2026-12-12", twoAdults, "FIQUE5", ctx);
    expect(q.subtotal).toBe(2780);
    expect(q.discount).toBe(540);
    expect(q.flex).toBe(2240);

    const short = quote(jardim, "2026-12-07", "2026-12-11", twoAdults, "FIQUE5", ctx);
    expect(short.coupon).toMatchObject({
      applied: false,
      message: "Cupom válido para estadias a partir de 5 noites",
    });
  });

  it("cupom inexistente, inativo ou fora da validade", () => {
    expect(applyCoupon("NAOEXISTE", jardim, "2026-12-08", [540], ctx.coupons).message).toBe("Cupom não encontrado");
    expect(applyCoupon("VELHO", jardim, "2026-12-08", [540], ctx.coupons).message).toBe("Cupom não encontrado");
    expect(applyCoupon("NATAL", jardim, "2026-12-08", [540], ctx.coupons).message).toBe(
      "Cupom fora do período de validade",
    );
    expect(applyCoupon("NATAL", jardim, "2026-12-21", [700], ctx.coupons).applied).toBe(true);
  });

  it("cupom vazio é ignorado", () => {
    expect(quote(jardim, "2026-12-08", "2026-12-11", twoAdults, "  ", ctx).coupon).toBeNull();
  });
});
