"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { dbErrorMessage, zodErrorState, type FormState } from "@/lib/form-state";
import { roomSchema, roomTypeSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function saveRoomType(
  id: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireStaff();
  const parsed = roomTypeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("room_types").update(parsed.data).eq("id", id)
    : await supabase.from("room_types").insert(parsed.data);
  if (error) return { error: dbErrorMessage(error) };

  updateTag("room_types"); // atualiza home e /quartos do site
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

  redirect("/admin/quartos");
}
