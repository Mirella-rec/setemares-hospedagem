"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { dbErrorMessage, zodErrorState, type FormState } from "@/lib/form-state";
import { roomSchema, slugify } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

/** Cria ou edita um quarto: dados do site e da operação numa única transação (save_room). */
export async function saveRoom(
  id: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireStaff();
  const parsed = roomSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);

  const data = { ...parsed.data, slug: parsed.data.slug || slugify(parsed.data.name) };
  if (!data.slug) return { fieldErrors: { slug: ["Informe um identificador"] } };

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_room", { p_room_id: id, p_data: data });
  if (error) {
    if (error.code === "23505") {
      return { error: "Já existe um quarto com esse nome ou identificador." };
    }
    return { error: dbErrorMessage(error) };
  }

  updateTag("catalog"); // nome, preço e disponibilidade aparecem no site
  redirect("/admin/quartos");
}
