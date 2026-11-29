import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { BookingError } from "./booking-server";

const noStore = { "Cache-Control": "no-store" };

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: noStore });
}

export function validationError(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    fieldErrors[key] ??= issue.message;
  }
  return json({ error: Object.values(fieldErrors)[0] ?? "Dados inválidos", code: "invalid", fieldErrors }, 400);
}

export function errorResponse(err: unknown) {
  if (err instanceof BookingError) return json({ error: err.message, code: err.code }, err.status);
  console.error(err);
  return json({ error: "Algo deu errado. Tente novamente ou fale com a gente pelo WhatsApp.", code: "server" }, 500);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
