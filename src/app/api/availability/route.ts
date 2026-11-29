import type { NextRequest } from "next/server";
import { errorResponse, json, validationError } from "@/lib/api";
import { getCalendar } from "@/lib/booking-server";
import { availabilityQuerySchema } from "@/lib/booking-schemas";
import { nightsBetween } from "@/lib/pricing";

const MAX_RANGE_DAYS = 93;

/** GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD&guests=2 → preço mínimo e esgotados por noite. */
export async function GET(request: NextRequest) {
  const parsed = availabilityQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return validationError(parsed.error);

  const { from, to, guests } = parsed.data;
  if (nightsBetween(from, to) > MAX_RANGE_DAYS) {
    return json({ error: `Consulte no máximo ${MAX_RANGE_DAYS} dias por vez`, code: "invalid" }, 400);
  }

  try {
    return json({ from, to, guests, days: await getCalendar(from, to, guests) });
  } catch (err) {
    return errorResponse(err);
  }
}
