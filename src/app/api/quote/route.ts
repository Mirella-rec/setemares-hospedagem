import { errorResponse, json, readJson, validationError } from "@/lib/api";
import { getQuoteOptions } from "@/lib/booking-server";
import { quoteRequestSchema } from "@/lib/booking-schemas";

/** POST /api/quote → cotação (total da estadia) por acomodação, com disponibilidade. */
export async function POST(request: Request) {
  const parsed = quoteRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);

  try {
    return json(await getQuoteOptions(parsed.data));
  } catch (err) {
    return errorResponse(err);
  }
}
