"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reservationSchema } from "@/lib/validation";

export async function reserveAction(formData: FormData) {
  const parsed = reservationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/reservar?erro=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }
  const input = parsed.data;
  const backTo = `/reservar?check_in=${input.check_in}&check_out=${input.check_out}&guests=${input.adults + input.children}`;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    redirect(`/login?next=${encodeURIComponent(backTo)}`);
  }

  // Preço e quarto são definidos no banco (public.create_reservation)
  const { error } = await supabase.rpc("create_reservation", {
    p_room_type_id: input.room_type_id,
    p_check_in: input.check_in,
    p_check_out: input.check_out,
    p_adults: input.adults,
    p_children: input.children,
    p_notes: input.notes ?? null,
  });

  if (error) {
    redirect(`${backTo}&erro=${encodeURIComponent(error.message)}`);
  }

  redirect("/minhas-reservas?nova=1");
}
