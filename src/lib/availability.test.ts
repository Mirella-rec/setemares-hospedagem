import { describe, expect, it } from "vitest";
import { type Occupancy, type Unit, buildCalendar, freeUnitsForStay } from "./availability";
import type { Accommodation, PricingContext } from "./pricing";

const std: Accommodation = { id: "std", slug: "standard", name: "Standard", capacity: 2, baseRate: 280 };
const fam: Accommodation = { id: "fam", slug: "familia", name: "Família", capacity: 4, baseRate: 520 };
const units: Unit[] = [
  { id: "r101", roomTypeId: "std", number: "101" },
  { id: "r102", roomTypeId: "std", number: "102" },
  { id: "r203", roomTypeId: "fam", number: "203" },
];
const ctx: PricingContext = {
  seasons: [{ name: "Alta", startsOn: "2026-12-15", endsOn: "2027-03-05", multiplier: 1.3, minNights: 3, priority: 1 }],
  settings: {
    weekendDays: [5, 6],
    weekendMultiplier: 1.15,
    pixDiscount: 0.08,
    depositRate: 0.3,
    freeCancelDays: 15,
    holdHours: 2,
    maxGuests: 4,
  },
  coupons: [],
};

describe("freeUnitsForStay", () => {
  const occupied: Occupancy[] = [{ roomId: "r101", checkIn: "2026-12-08", checkOut: "2026-12-10" }];

  it("exclui unidades ocupadas em qualquer noite da estadia", () => {
    expect(freeUnitsForStay("std", units, occupied, "2026-12-09", "2026-12-11").map((u) => u.number)).toEqual(["102"]);
  });

  it("check-out e check-in no mesmo dia não conflitam", () => {
    expect(freeUnitsForStay("std", units, occupied, "2026-12-10", "2026-12-12").map((u) => u.number)).toEqual([
      "101",
      "102",
    ]);
  });
});

describe("buildCalendar", () => {
  it("mostra o menor preço entre as acomodações livres", () => {
    const days = buildCalendar([std, fam], units, [], "2026-12-08", "2026-12-10", 2, ctx);
    expect(days.map((d) => d.minPrice)).toEqual([280, 280]);
  });

  it("filtra por capacidade", () => {
    const days = buildCalendar([std, fam], units, [], "2026-12-08", "2026-12-09", 3, ctx);
    expect(days[0].minPrice).toBe(520);
  });

  it("noite esgotada quando todas as unidades elegíveis estão ocupadas", () => {
    const occupied: Occupancy[] = [
      { roomId: "r101", checkIn: "2026-12-08", checkOut: "2026-12-09" },
      { roomId: "r102", checkIn: "2026-12-08", checkOut: "2026-12-09" },
    ];
    const twoGuests = buildCalendar([std, fam], units, occupied, "2026-12-08", "2026-12-10", 2, ctx);
    expect(twoGuests[0]).toMatchObject({ minPrice: 520, soldOut: false }); // sobra a Família
    expect(twoGuests[1].minPrice).toBe(280);

    const onlyStd = buildCalendar([std], units, occupied, "2026-12-08", "2026-12-09", 2, ctx);
    expect(onlyStd[0]).toMatchObject({ minPrice: null, soldOut: true });
  });

  it("informa estadia mínima e temporada do dia", () => {
    const [low, high] = buildCalendar([std], units, [], "2026-12-14", "2026-12-16", 2, ctx);
    expect(low).toMatchObject({ minNights: 1, season: null });
    expect(high).toMatchObject({ minNights: 3, season: "Alta", minPrice: 360 });
  });
});
