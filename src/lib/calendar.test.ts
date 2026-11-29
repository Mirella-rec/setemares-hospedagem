import { describe, expect, it } from "vitest";
import type { CalendarDay } from "./availability";
import {
  type DayMap,
  addMonths,
  checkoutWindow,
  dayState,
  guestsLabel,
  longDate,
  monthGrid,
  monthLabel,
  nextSelection,
  shortDate,
} from "./calendar";

const day = (date: string, extra: Partial<CalendarDay> = {}): CalendarDay => ({
  date,
  minPrice: 280,
  soldOut: false,
  minNights: 1,
  season: null,
  ...extra,
});
const map = (...d: CalendarDay[]): DayMap => new Map(d.map((x) => [x.date, x]));

describe("grade e rótulos", () => {
  it("dezembro de 2026 começa numa terça", () => {
    const grid = monthGrid("2026-12-01");
    expect(grid[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(grid.every((w) => w.length === 7)).toBe(true);
  });

  it("avança meses virando o ano", () => {
    expect(addMonths("2026-12-01", 1)).toBe("2027-01-01");
    expect(addMonths("2027-01-01", -1)).toBe("2026-12-01");
    expect(monthLabel("2027-03-01")).toBe("março 2027");
  });

  it("formata datas e hóspedes", () => {
    expect(shortDate("2026-12-08")).toBe("ter, 8 dez");
    expect(longDate("2026-12-08")).toBe("terça-feira, 8 de dezembro");
    expect(guestsLabel(2, 0)).toBe("2 adultos");
    expect(guestsLabel(1, 1)).toBe("1 adulto, 1 criança");
  });
});

describe("seleção", () => {
  it("1º clique define o check-in, 2º o check-out; antes do check-in reinicia", () => {
    expect(nextSelection("2026-12-08", null, null)).toEqual({ checkIn: "2026-12-08", checkOut: null });
    expect(nextSelection("2026-12-11", "2026-12-08", null)).toEqual({ checkIn: "2026-12-08", checkOut: "2026-12-11" });
    expect(nextSelection("2026-12-05", "2026-12-08", null)).toEqual({ checkIn: "2026-12-05", checkOut: null });
    expect(nextSelection("2026-12-20", "2026-12-08", "2026-12-11")).toEqual({ checkIn: "2026-12-20", checkOut: null });
  });

  it("janela de check-out respeita a estadia mínima e para na 1ª noite esgotada", () => {
    const days = map(day("2026-12-20", { minNights: 3 }), day("2026-12-24", { soldOut: true }));
    expect(checkoutWindow("2026-12-20", days)).toEqual({ min: "2026-12-23", max: "2026-12-24" });
  });

  it("estados do dia", () => {
    const days = map(
      day("2026-12-07", { soldOut: true, minPrice: null }),
      day("2026-12-08"),
      day("2026-12-20", { minNights: 3, season: "Alta" }),
    );
    const today = "2026-12-06";

    expect(dayState("2026-12-05", today, days, null, null)).toMatchObject({ disabled: true, isPast: true });
    expect(dayState("2026-12-06", today, days, null, null)).toMatchObject({ isToday: true, disabled: false });
    expect(dayState("2026-12-07", today, days, null, null)).toMatchObject({ disabled: true, soldOut: true });
    expect(dayState("2026-12-20", today, days, null, null)).toMatchObject({ high: true, disabled: false });

    // escolhendo o check-out a partir de 20/12 (mínimo 3 noites)
    expect(dayState("2026-12-21", today, days, "2026-12-20", null)).toMatchObject({
      disabled: true,
      reason: "Mínimo de 3 noites a partir de dom, 20 dez",
    });
    expect(dayState("2026-12-23", today, days, "2026-12-20", null).disabled).toBe(false);

    // esgotado pode ser dia de saída
    const out = map(day("2026-12-08"), day("2026-12-10", { soldOut: true }));
    expect(dayState("2026-12-10", today, out, "2026-12-08", null).disabled).toBe(false);
    expect(dayState("2026-12-11", today, out, "2026-12-08", null)).toMatchObject({
      disabled: true,
      reason: "Há noites esgotadas no caminho",
    });

    // intervalo
    expect(dayState("2026-12-09", today, days, "2026-12-08", "2026-12-11").inRange).toBe(true);
  });
});
