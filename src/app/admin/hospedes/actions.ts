"use server";

import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { dbErrorMessage, zodErrorState, type FormState } from "@/lib/form-state";
import { safeNext } from "@/lib/safe-next";
import { guestSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function saveGuest(
  id: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireStaff();
  const parsed = guestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);

  const supabase = await createClient();
  if (id) {
    const { error } = await supabase.from("guests").update(parsed.data).eq("id", id);
    if (error) return { error: dbErrorMessage(error) };
    redirect(`/admin/hospedes/${id}`);
  }

  const { data, error } = await supabase.from("guests").insert(parsed.data).select("id").single();
  if (error) return { error: dbErrorMessage(error) };

  // Volta para o fluxo de origem (ex.: nova reserva) já com o hóspede selecionado
  const back = formData.get("voltar");
  if (typeof back === "string" && back) {
    const url = safeNext(back, "/admin/hospedes");
    redirect(`${url}${url.includes("?") ? "&" : "?"}hospede=${data.id}`);
  }
  redirect(`/admin/hospedes/${data.id}`);
}
