import type { PostgrestError } from "@supabase/supabase-js";
import type { z } from "zod";

/** Estado retornado pelas Server Actions de formulário. */
export type FormState =
  | {
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
    }
  | undefined;

export function zodErrorState(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { error: "Verifique os campos destacados.", fieldErrors };
}

/** Traduz erros do Postgres/PostgREST para mensagens amigáveis. */
export function dbErrorMessage(error: PostgrestError): string {
  switch (error.code) {
    case "23505":
      return "Já existe um registro com esses dados.";
    case "23P01":
      return "O quarto já possui uma reserva nesse período.";
    case "23503":
      return "Este registro está vinculado a outros dados e não pode ser alterado assim.";
    case "23514":
      return "Os dados informados não respeitam as regras do sistema.";
    case "42501":
      return "Você não tem permissão para esta ação.";
    default:
      return error.message;
  }
}
