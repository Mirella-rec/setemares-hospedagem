import { errorResponse, json, readJson, validationError } from "@/lib/api";
import { createBooking } from "@/lib/booking-server";
import { bookingRequestSchema } from "@/lib/booking-schemas";

/**
 * POST /api/bookings → registra o pedido (status "pending", aguardando
 * aprovação da anfitriã, segurando as datas) e devolve o código e o link do WhatsApp.
 * Não confirma a reserva: a anfitriã aprova ou recusa no painel.
 */
export async function POST(request: Request) {
  const body = await readJson(request);

  // Honeypot preenchido: responde como erro genérico, sem dar pistas
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return json({ error: "Não foi possível registrar o pedido", code: "invalid" }, 400);
  }

  const parsed = bookingRequestSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  try {
    return json(await createBooking(parsed.data), 201);
  } catch (err) {
    return errorResponse(err);
  }
}
