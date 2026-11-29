"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { dbErrorMessage, zodErrorState, type FormState } from "@/lib/form-state";
import { roomSchema, roomTypeSchema, slugify } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function saveRoomType(
  id: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireStaff();
  const parsed = roomTypeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);

  const data = { ...parsed.data, slug: parsed.data.slug || slugify(parsed.data.name) };
  if (!data.slug) return { fieldErrors: { slug: ["Informe um identificador"] } };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("room_types").update(data).eq("id", id)
    : await supabase.from("room_types").insert(data);
  if (error) return { error: dbErrorMessage(error) };

  updateTag("room_types"); // atualiza o site
  updateTag("catalog");
  redirect("/admin/quartos/tipos");
}

export async function saveRoom(
  id: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireStaff();
  const parsed = roomSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("rooms").update(parsed.data).eq("id", id)
    : await supabase.from("rooms").insert(parsed.data);
  if (error) return { error: dbErrorMessage(error) };

  updateTag("catalog"); // unidades disponíveis mudam a disponibilidade do site
  redirect("/admin/quartos");
}
